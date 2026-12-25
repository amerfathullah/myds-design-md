// How urgently a toast is announced, in Chromium's accessibility tree
// (ADR-0014). Radix announces each toast in a visually hidden
// `role="status"` span of its own, portalled to `<body>`, that fills with
// "Notification" and the toast's text two animation frames after it mounts,
// and is removed a second after. Its `aria-live` follows ToastRoot's `type`,
// which ToastRoot defaults by Variant when none is given. So under a default
// AutoToast, an `error` toast's announcement is an assertive live region,
// which interrupts the screen reader, and a `success` toast's is a polite
// one, announced at the next pause. Each title names its Variant, e.g.
// "Ralat: Borang tidak dihantar". `ariaSnapshot()` doesn't show `live`, so the
// test reads the full tree through the Chrome DevTools Protocol. The unit
// tests check the same, and every Variant, by the span's `aria-live`.
//
// Another test covers a toast's exit animation: AutoToast drops a toast from
// its list once it has closed, and must not cut the animation off (#362).
//
// The rest cover the countdown bar, which follows the timer that closes the
// toast (#359). Radix pauses the timers of all the toasts together. The tests
// read the bar's own animation, not its width at a given time, so they don't
// depend on how fast the page runs.
//
// The page is toast.page.jsx: the React components themselves, bundled with
// esbuild, on the stylesheet the Tailwind import compiles for full.css's
// sources. It fires each toast through the library's toast hook.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(new URL("./toast.page.jsx", import.meta.url));
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

let browser;
let html;
before(async () => {
  const [bundle, css] = await Promise.all([
    build({
      entryPoints: [pageSource],
      bundle: true,
      write: false,
      format: "iife",
      jsx: "automatic",
      nodePaths: [reactModules],
      // React's development build, so the test sees its warnings
      define: { ...registryDefine, "process.env.NODE_ENV": '"development"' },
      logLevel: "silent",
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  const script = bundle.outputFiles[0].text.replaceAll(
    "</script",
    "<\\/script",
  );
  html = `<!doctype html><html lang="ms"><head><style>${css}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens the page and runs `use` on it once React has rendered it and
// AutoToast, with `toastProps`, listens for toasts. Nothing logs an error or
// a warning.
async function withPage(use, toastProps = {}) {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 768 },
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(
      html.replace(
        "<script>",
        () =>
          `<script>window.toastProps = ${JSON.stringify(toastProps)}</script><script>`,
      ),
    );
    await page.waitForFunction(() => window.ready.length === 1);
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// Fires a toast of `variant` titled `title`, waits until its announcement
// holds its text, and returns each `status` node in Chromium's accessibility
// tree: the text its children hold, and its `live`. The tree is read at
// once, as Radix removes the announcement a second after it mounts.
async function fireAndReadAnnouncements(page, variant, title) {
  const client = await page.context().newCDPSession(page);
  try {
    await page.evaluate((event) => window.fire(event.variant, event.title), {
      variant,
      title,
    });
    await page.waitForFunction(
      (text) =>
        [...document.querySelectorAll('[role="status"]')].some(
          (status) => status.textContent === text,
        ),
      `Notification ${title}`,
    );
    const { nodes } = await client.send("Accessibility.getFullAXTree");
    const byId = new Map(nodes.map((node) => [node.nodeId, node]));
    return nodes
      .filter((node) => !node.ignored && node.role?.value === "status")
      .map((node) => ({
        text: (node.childIds ?? [])
          .map((id) => byId.get(id)?.name?.value ?? "")
          .join(""),
        live: node.properties?.find((property) => property.name === "live")
          ?.value.value,
      }));
  } finally {
    await client.detach();
  }
}

test("an error toast's announcement is an assertive live region, which interrupts the screen reader", () =>
  withPage(async (page) => {
    const title = "Ralat: Borang tidak dihantar";
    assert.deepEqual(await fireAndReadAnnouncements(page, "error", title), [
      { text: `Notification ${title}`, live: "assertive" },
    ]);
  }));

test("a success toast's announcement is a polite live region, announced at the next pause", () =>
  withPage(async (page) => {
    const title = "Berjaya: Data disimpan";
    assert.deepEqual(await fireAndReadAnnouncements(page, "success", title), [
      { text: `Notification ${title}`, live: "polite" },
    ]);
  }));

test("a closed toast's exit animation plays to its end, even when another toast arrives during it", () =>
  withPage(async (page) => {
    await page.evaluate(() => window.fire("info", "A"));
    const toasts = page.locator("ol > li");
    await toasts.getByRole("button").click();
    const closing = page.locator('ol > li[data-state="closed"]');
    // Held half way, so the other toast arrives during it however slow the
    // page is
    const animation = await closing.evaluateHandle((toast) => {
      const [exit, ...others] = toast.getAnimations();
      if (others.length || exit?.animationName !== "exit")
        throw new Error("The toast has no exit animation of its own");
      exit.pause();
      exit.currentTime = exit.effect.getComputedTiming().duration / 2;
      return exit;
    });
    await page.evaluate(() => window.fire("info", "B"));
    await toasts.nth(1).waitFor();
    // Two frames, for anything B's arrival set off
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    assert.deepEqual(await toasts.allInnerTexts(), ["A", "B"]);
    await animation.evaluate((exit) => exit.play());
    await closing.waitFor({ state: "detached" });
    assert.deepEqual(await toasts.allInnerTexts(), ["B"]);
  }));

// Each toast's countdown bar, in the order the toasts are shown: whether its
// animation is running, paused or finished ("none" if it has no animation),
// how far through it is in ms, and the bar's share of the toast's width
const readBars = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("ol > li")].map((toast) => {
      const bar = toast.querySelector(".animate-expire");
      const [animation] = bar.getAnimations();
      return {
        state: animation?.playState ?? "none",
        time: animation?.currentTime ?? null,
        width: bar.getBoundingClientRect().width / toast.clientWidth,
      };
    }),
  );

// Waits until every bar's animation is in `state`, and has settled there
const barsAre = (page, state) =>
  page.waitForFunction(
    (state) => {
      const bars = [...document.querySelectorAll("ol > li .animate-expire")];
      return (
        bars.length > 0 &&
        bars.every((bar) => {
          const [animation] = bar.getAnimations();
          return animation?.playState === state && !animation.pending;
        })
      );
    },
    state,
    { timeout: 2000 },
  );

const fire = (page, title) =>
  page.evaluate((title) => window.fire("info", title), title);

// Fires the page's first toast and waits until Radix listens for pauses. It
// starts a few ms after the toast appears, and a pause before that is missed,
// by the timer as by the bar. So this blurs the window until the bar pauses,
// and then resumes it.
async function fireFirst(page, title) {
  await fire(page, title);
  await page.waitForFunction(
    () => {
      window.dispatchEvent(new Event("blur"));
      const bar = document.querySelector("ol > li .animate-expire");
      return bar?.getAnimations()[0]?.playState === "paused";
    },
    undefined,
    { timeout: 2000 },
  );
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await barsAre(page, "running");
}

// Each way Radix pauses the toasts' timers, and the way it resumes them
const pauses = {
  "the focus is on the toasts": [
    (page) => page.keyboard.press("F8"),
    (page) => page.locator("#outside").focus(),
  ],
  "the pointer is on one of the toasts": [
    async (page) => {
      const box = await page.locator("ol > li").first().boundingBox();
      await page.mouse.move(box.x + 20, box.y + 10);
      await page.mouse.move(box.x + 24, box.y + 12);
    },
    (page) => page.mouse.move(5, 5),
  ],
  "the window isn't focused": [
    (page) => page.evaluate(() => window.dispatchEvent(new Event("blur"))),
    (page) => page.evaluate(() => window.dispatchEvent(new Event("focus"))),
  ],
};

for (const [when, [pause, resume]] of Object.entries(pauses))
  test(`every toast's countdown bar pauses while ${when}, and then goes on`, () =>
    withPage(
      async (page) => {
        await fireFirst(page, "A");
        await fire(page, "B");
        await page.locator("ol > li").nth(1).waitFor();
        await barsAre(page, "running");
        await pause(page);
        await barsAre(page, "paused");
        const paused = await readBars(page);
        assert.equal(paused.length, 2);
        await page.waitForTimeout(200);
        assert.deepEqual(await readBars(page), paused);
        // A bar that started again would have a new animation
        const animations = await page.evaluateHandle(() =>
          [...document.querySelectorAll("ol > li .animate-expire")].map(
            (bar) => bar.getAnimations()[0],
          ),
        );
        await resume(page);
        await barsAre(page, "running");
        assert.deepEqual(
          await animations.evaluate((animations) =>
            animations.map((animation) => animation.playState),
          ),
          ["running", "running"],
        );
      },
      { duration: 20_000 },
    ));

test("a toast that arrives during a pause has a full, paused countdown bar", () =>
  withPage(async (page) => {
    await fireFirst(page, "A");
    await page.keyboard.press("F8");
    await barsAre(page, "paused");
    await fire(page, "B");
    await page.locator("ol > li").nth(1).waitFor();
    const { state, time, width } = (await readBars(page))[1];
    assert.deepEqual(
      { state, time, width },
      { state: "paused", time: 0, width: 1 },
    );
    await page.locator("#outside").focus();
    await barsAre(page, "running");
  }));

// Closing the only toast with its button moves the focus to the viewport,
// which pauses the timers. Radix stops listening once no toast is left, so
// it doesn't resume them when the focus moves on. The next toast stays open,
// and its bar must not run out.
test("a toast that arrives after Radix has left the timers paused has a full, paused countdown bar", () =>
  withPage(async (page) => {
    await fireFirst(page, "A");
    const toasts = page.locator("ol > li");
    await toasts.getByRole("button").click();
    await toasts.waitFor({ state: "detached" });
    await page.locator("#outside").focus();
    await page.mouse.move(5, 5);
    await fire(page, "B");
    await toasts.waitFor();
    assert.deepEqual(await readBars(page), [
      { state: "paused", time: 0, width: 1 },
    ]);
  }));

test("a countdown bar is empty while its toast's exit animation plays", () =>
  withPage(
    async (page) => {
      // Holds the exit animation at its start, however slow the page is
      await page.evaluate(() => {
        document.addEventListener("animationstart", (event) => {
          if (event.animationName !== "exit") return;
          for (const animation of event.target.getAnimations())
            animation.pause();
        });
      });
      await fire(page, "A");
      await page.locator('ol > li[data-state="closed"]').waitFor();
      // The bar and the timer start a few ms apart, so the bar may have a
      // little left when the toast closes
      await barsAre(page, "finished");
      const [bar] = await readBars(page);
      assert.equal(bar.width, 0);
    },
    { duration: 500 },
  ));
