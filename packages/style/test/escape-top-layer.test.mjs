// Escape closes only the layer that opened last, however soon it's pressed
// after that layer opens, in Chromium with real key presses, on React 18 and
// 19 (#405). Radix's layers listen for Escape once a state update has rendered
// them as the top one. React 18 runs that update in a task of its own, and so
// does React 19 for a Dialog. An Escape pressed first, or while the page was
// busy, went to the layer below: cancelling a menu in a Dialog closed the
// whole Dialog. The library now has React run the update at once, through an
// event that is Radix's own. If a Radix release renames it, these tests fail.
//
// The page is escape-top-layer.page.jsx: the React components themselves,
// bundled with esbuild once for each React, on the stylesheet the Tailwind
// import compiles for full.css's sources. React 18 is this package's
// `react-18` and `react-dom-18`.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./escape-top-layer.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);
const { resolve } = createRequire(import.meta.url);
const directory = (name) => path.dirname(resolve(`${name}/package.json`));

// The React each bundle takes, wherever it's imported: the components' own, or
// React 18
const reacts = {
  18: { react: directory("react-18"), "react-dom": directory("react-dom-18") },
  19: {},
};
// On a checkout put on React 18 (`pnpm react-18`), the components' own is
// React 18 too, so there's no React 19 to test
const skipped = (major) =>
  major === "19" &&
  createRequire(import.meta.url)(
    path.join(reactModules, "react/package.json"),
  ).version.startsWith("18.") &&
  "this checkout is on React 18";
const pageUrl = "http://escape-top-layer.test/";

let browser;
const html = {};
before(async () => {
  const css = compile(`${fullCssSources()}\n@source "${pageSource}";`);
  await Promise.all([
    ...Object.entries(reacts).map(async ([major, alias]) => {
      const bundle = await build({
        entryPoints: [pageSource],
        bundle: true,
        write: false,
        format: "iife",
        jsx: "automatic",
        nodePaths: [reactModules],
        alias,
        // React's development build, so the test sees its warnings
        define: { ...registryDefine, "process.env.NODE_ENV": '"development"' },
        logLevel: "silent",
      });
      const script = bundle.outputFiles[0].text.replaceAll(
        "</script",
        "<\\/script",
      );
      html[major] =
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Layers</title><style>${await css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;
    }),
    chromium.launch().then((launched) => void (browser = launched)),
  ]);
});
after(() => browser?.close());

const wait = (page, ms) =>
  page.evaluate((ms) => new Promise((done) => setTimeout(done, ms)), ms);

// Opens the page on React `major` with the query `query` (see
// escape-top-layer.page.jsx) and runs `use` on it. Nothing logs an error or a
// warning.
async function withPage(major, query, use) {
  const context = await browser.newContext({
    // Wide enough for the date picker to open a popover, not a dialog
    viewport: { width: 1280, height: 800 },
  });
  try {
    const page = await context.newPage();
    const logged = [];
    page.on("pageerror", (error) => logged.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        logged.push(message.text());
    });
    await page.route(`${pageUrl}**`, (route) =>
      route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: html[major],
      }),
    );
    await page.goto(`${pageUrl}?${new URLSearchParams(query)}`);
    await page.waitForFunction(() => window.ready);
    assert.equal(
      (await page.evaluate(() => window.reactVersion)).split(".")[0],
      major,
    );
    await use(page);
    assert.deepEqual(logged, []);
  } finally {
    await context.close();
  }
}

// Sends Enter, then Escape, without waiting for the page in between. With
// `pause`, Escape comes that many milliseconds later, though not after a pause
// for the page to finish.
async function enterThenEscape(page, pause) {
  const session = await page.context().newCDPSession(page);
  const press = (key, windowsVirtualKeyCode, text) =>
    ["keyDown", "keyUp"].map((type) =>
      session.send("Input.dispatchKeyEvent", {
        type,
        key,
        code: key,
        windowsVirtualKeyCode,
        ...(type === "keyDown" && text && { text }),
      }),
    );
  const sent = press("Enter", 13, "\r");
  if (pause) await new Promise((done) => setTimeout(done, pause));
  await Promise.all([...sent, ...press("Escape", 27)]);
}

// Each layer, what it opens over, and the event that opens it
const pairs = [
  ["dropdown", "dialog", "keydown"],
  ["select", "dialog", "keydown"],
  ["popover", "dialog", "click"],
  ["dialog", "dialog", "click"],
  ["dropdown", "toast", "keydown"],
  ["popover", "toast", "click"],
  ["date-picker", "toast", "click"],
];

for (const major of Object.keys(reacts)) {
  for (const [top, under, event] of pairs)
    for (const busy of [false, true])
      test(
        `React ${major}: an Escape ${busy ? "while the page is busy" : "straight"} after a ${top} opens over a ${under} closes the ${top} alone, and the next closes the ${under}`,
        { skip: skipped(major) },
        () =>
          withPage(major, { top, under }, async (page) => {
            await page.click("[data-test=under]");
            await page.waitForFunction(() => window.layers().under);
            const trigger =
              top === "date-picker"
                ? page.getByRole("button", { name: "Date" })
                : page.locator("[data-test=top]");
            // Past the timers Radix moves focus on as the layer below opens
            await wait(page, 50);
            await trigger.focus();

            // What the page opened, as it opened it
            await page.evaluate(() => {
              window.opened = false;
              new MutationObserver(() => {
                window.opened ||= window.layers().top;
              }).observe(document, {
                subtree: true,
                childList: true,
                attributes: true,
              });
            });
            if (busy) await page.evaluate((e) => window.busyAfter(e), event);
            await enterThenEscape(page, busy ? 50 : 0);
            await wait(page, 100);
            assert.equal(await page.evaluate(() => window.opened), true);
            assert.deepEqual(await page.evaluate(() => window.layers()), {
              under: true,
              top: false,
            });

            await page.keyboard.press("Escape");
            await wait(page, 100);
            assert.deepEqual(await page.evaluate(() => window.layers()), {
              under: false,
              top: false,
            });
          }),
      );

  // As an app's own tests open one, with nothing waited for inside `act`
  test(
    `React ${major}: a dialog opened over a dialog in a synchronous \`act\` logs no "not wrapped in act" warning`,
    { skip: skipped(major) },
    () =>
      withPage(
        major,
        { top: "dialog", under: "dialog", act: "" },
        async (page) => {
          for (const name of ["under", "top"]) {
            await page.evaluate(
              (name) =>
                window.act(() =>
                  document.querySelector(`[data-test=${name}]`).click(),
                ),
              name,
            );
            await wait(page, 50);
          }
          assert.deepEqual(await page.evaluate(() => window.layers()), {
            under: true,
            top: true,
          });
        },
      ),
  );
}
