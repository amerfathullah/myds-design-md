// CookieBanner in Chromium, with real mouse and keyboard input, on the
// compiled stylesheet. It's a page region, not a dialog (ADR-0009): the
// first click outside it reaches its target and leaves it open, and Tab and
// Shift+Tab leave it in DOM order. It sits where the guideline puts it
// (#195): below `md:` it stretches across the window, 18px from its left,
// right and bottom edges, and from `md:` up it's 500px wide in the
// bottom-left corner, 24px from the left and bottom edges. Its action row
// still stacks below `sm:`. A toast never covers its buttons: below `lg:` the
// toasts stack above it (#385). Its top stays clear of the Navbar, which
// would cover its title and close button (#386). While it's shown, it pads the
// page's scroll area and `<body>` by its height and bottom gap, on a phone
// and on desktop, so tabbing through a phone's page never leaves a focused
// control's whole height behind it, even after Customise makes it taller. In
// landscape on a phone and in short desktop windows it stays between those
// two gaps and scrolls inside. Closing it doesn't scroll the page, and it
// slides out before it leaves the document. Its section takes focus when the
// keyboard opens it. Under forced colours the section draws an outline only
// while it holds focus (#159), and in normal colours it draws none, not even
// the browser's. Opened by the keyboard, the section draws the inset focus
// ring while it holds focus, in both themes, on a phone and on desktop;
// opened on load or by a click, it draws none (#272).
//
// The page is cookie-banner.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./cookie-banner.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

const phone = { width: 375, height: 667 };
const landscape = { width: 667, height: 375 };
const desktop = { width: 1024, height: 768 };

// Where the page is served, so it opens as a visitor's browser opens it.
// `setContent` writes the page during a user gesture, which the banner takes
// for a visitor action, so it takes focus as it opens on the page's load.
const pageUrl = "http://cookie-banner.test/";

let browser;
let css;
let script;
before(async () => {
  const [bundle, compiled] = await Promise.all([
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
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

// Transitions and animations off, so each state reads as it ends
const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

// Opens the page at `viewport` and runs `use` on it, once React has rendered
// it and the banner is open. With `animate`, the banner's animations run.
// `query` is the page's, such as "?toasts=1" to show a toast too, and
// "?frame" the Masthead and the Navbar. `forcedColors` is Playwright's
// option, "active" for forced colours. Nothing logs an error or a warning.
async function withPage(
  viewport,
  use,
  { animate = false, query = "", forcedColors = "none" } = {},
) {
  // Reduced motion, so the page's smooth scrolling doesn't delay a scroll
  const context = await browser.newContext({
    viewport,
    reducedMotion: "reduce",
    forcedColors,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    const url = pageUrl + query;
    await page.route(url, (route) =>
      route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: `<!doctype html><html><head><style>${css}</style>${animate ? "" : `<style>${still}</style>`}</head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`,
      }),
    );
    await page.goto(url);
    await page.waitForFunction(
      () =>
        window.ready.length === 1 &&
        document.querySelector("section")?.dataset.state === "open",
    );
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// Waits for two frames, so a ResizeObserver has called back
const frames = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

// What has focus: its id, or the text of a button without one
const focused = (page) =>
  page.evaluate(() => {
    const element = document.activeElement;
    return element.id || element.textContent.trim() || element.tagName;
  });

// The banner's state: whether it's in the document, its `data-state`, and
// the open changes it reported
const bannerState = (page) =>
  page.evaluate(() => ({
    inDocument: !!document.querySelector("section"),
    state: document.querySelector("section")?.dataset.state,
    openChanges: window.openChanges,
  }));

// Runs in the page: the banner's rendered height plus its bottom gap, and the
// inline padding it set on `<html>`'s scroll area and on `<body>`
function readPadding() {
  const banner = document.querySelector("section").getBoundingClientRect();
  return {
    needed: banner.height + (window.innerHeight - banner.bottom),
    scrollPadding: parseFloat(
      document.documentElement.style.getPropertyValue("scroll-padding-bottom"),
    ),
    bodyPadding: parseFloat(
      document.body.style.getPropertyValue("padding-bottom"),
    ),
  };
}

// Whether both paddings are the banner's height plus its bottom gap, rounded
// up to a whole pixel
const paddingsMatchBanner = ({ needed, scrollPadding, bodyPadding }) =>
  needed > 0 &&
  [scrollPadding, bodyPadding].every(
    (padding) => padding >= needed && padding - needed < 1,
  );

test("the first click outside the banner reaches its target, and the banner stays open", () =>
  withPage(desktop, async (page) => {
    await page.click("#control-0");
    assert.deepEqual(await page.evaluate(() => window.clicks), ["control-0"]);
    assert.deepEqual(await bannerState(page), {
      inDocument: true,
      state: "open",
      openChanges: [],
    });
  }));

test("Tab from the banner's last control moves to the next element on the page, and Shift+Tab from its first to the element before it", () =>
  withPage(desktop, async (page) => {
    // The default view's last control is Customise; the Customise view's
    // row is hidden
    await page.getByRole("button", { name: "Customise" }).focus();
    await page.keyboard.press("Tab");
    const afterLast = await focused(page);
    // Its first is the close cross
    await page.getByRole("button", { name: "Close" }).focus();
    await page.keyboard.press("Shift+Tab");
    const beforeFirst = await focused(page);
    // And Tab from the element before it enters it at the cross
    await page.keyboard.press("Tab");
    const entering = await page.evaluate(() =>
      document.activeElement.getAttribute("aria-label"),
    );
    assert.deepEqual(
      { afterLast, beforeFirst, entering },
      { afterLast: "skip", beforeFirst: "before", entering: "Close" },
    );
  }));

// Runs in the page: the banner's gaps to the window's left, right and bottom
// edges, its width, and its padding, one number when it's the same on all
// four sides
function readPlacement() {
  const section = document.querySelector("section");
  const box = section.getBoundingClientRect();
  const style = getComputedStyle(section);
  const paddings = [
    style.paddingTop,
    style.paddingRight,
    style.paddingBottom,
    style.paddingLeft,
  ].map(parseFloat);
  const round = (value) => Math.round(value * 100) / 100;
  return {
    left: round(box.left),
    right: round(document.documentElement.clientWidth - box.right),
    bottom: round(window.innerHeight - box.bottom),
    width: round(box.width),
    padding: paddings.every((padding) => padding === paddings[0])
      ? paddings[0]
      : paddings,
  };
}

// The banner's placement in each of `cases`, `[label, viewport, expected]`,
// keeping only the measures each expects
async function readPlacements(cases) {
  const actual = {};
  for (const [label, viewport, expected] of cases) {
    const placement = await withPage(viewport, (page) =>
      page.evaluate(readPlacement),
    );
    actual[label] = Object.fromEntries(
      Object.keys(expected).map((key) => [key, placement[key]]),
    );
  }
  return actual;
}

// Checks the banner's placement in each of `cases`, `[label, viewport,
// expected]`
const assertPlacements = async (cases) =>
  assert.deepEqual(
    await readPlacements(cases),
    Object.fromEntries(cases.map(([label, , expected]) => [label, expected])),
  );

test("below `md:`, the banner stretches across the window, 18px from its left, right and bottom edges, with 18px padding", () =>
  assertPlacements([
    [
      "375×667",
      phone,
      { left: 18, right: 18, bottom: 18, width: 339, padding: 18 },
    ],
    // The widest window below `md:`, where nothing caps it at 500px
    [
      "767×1024",
      { width: 767, height: 1024 },
      { left: 18, right: 18, bottom: 18, width: 731, padding: 18 },
    ],
  ]));

test("from `md:` up, the banner is 500px wide in the bottom-left corner, 24px from the left and bottom edges", () =>
  assertPlacements([
    [
      "768×1024",
      { width: 768, height: 1024 },
      { left: 24, bottom: 24, width: 500, padding: 24 },
    ],
    ["1024×768", desktop, { left: 24, bottom: 24, width: 500 }],
    [
      "1440×900",
      { width: 1440, height: 900 },
      { left: 24, bottom: 24, width: 500 },
    ],
  ]));

// Runs in the page: how the default view's buttons lie in their row,
// "stacked" when each is the row's full width and below the one before,
// "row" when they share a line and none is the row's full width, else their
// boxes
function readActionRow() {
  const buttons = ["Accept all", "Reject all", "Customise"].map((name) =>
    [...document.querySelectorAll("section button")].find(
      (button) => button.textContent.trim() === name,
    ),
  );
  const row = buttons[0].parentElement.getBoundingClientRect();
  const boxes = buttons.map((button) => button.getBoundingClientRect());
  if (
    boxes.every(
      (box, index) =>
        box.left === row.left &&
        box.width === row.width &&
        (index === 0 || box.top >= boxes[index - 1].bottom),
    )
  )
    return "stacked";
  if (boxes.every((box) => box.top === boxes[0].top && box.width < row.width))
    return "row";
  return boxes.map(({ left, top, width }) => ({ left, top, width }));
}

test("the default view's buttons stack full width below `sm:` and sit in a row from `sm:` up, below `md:` too", async () => {
  const rows = {};
  for (const [label, viewport] of [
    ["375×667", phone],
    ["639×900", { width: 639, height: 900 }],
    ["640×900", { width: 640, height: 900 }],
    ["1024×768", desktop],
  ])
    rows[label] = await withPage(viewport, (page) =>
      page.evaluate(readActionRow),
    );
  assert.deepEqual(rows, {
    "375×667": "stacked",
    "639×900": "stacked",
    "640×900": "row",
    "1024×768": "row",
  });
});

const customise = async (page) => {
  await page.getByRole("button", { name: "Customise" }).click();
  await frames(page);
};
const views = {
  default: {
    show: () => {},
    buttons: ["Accept all", "Reject all", "Customise"],
  },
  Customise: { show: customise, buttons: ["Back", "Save preferences"] },
};

// Runs in the page: each toast's card, the newest first, as its edges and its
// gaps to the window's, whether it's whole, and not cut off by the viewport
// or the window's edges, and how far it reaches past the banner's top edge
function readToasts() {
  const round = (value) => Math.round(value * 100) / 100;
  const clip = document.querySelector("ol").getBoundingClientRect();
  const banner = document.querySelector("section")?.getBoundingClientRect();
  return [...document.querySelectorAll("ol > li")].reverse().map((toast) => {
    const box = toast.getBoundingClientRect();
    const { clientWidth } = document.documentElement;
    return {
      left: round(box.left),
      right: round(clientWidth - box.right),
      bottom: round(window.innerHeight - box.bottom),
      whole:
        toast.scrollHeight <= toast.clientHeight &&
        box.top >= Math.max(0, clip.top) &&
        box.bottom <= Math.min(window.innerHeight, clip.bottom),
      overBanner:
        !!banner && box.right > banner.left && box.left < banner.right
          ? round(
              Math.max(
                0,
                Math.min(box.bottom, banner.bottom) -
                  Math.max(box.top, banner.top),
              ),
            )
          : 0,
    };
  });
}

test("with a toast shown, each of the banner's buttons can be clicked in both views, and the whole toast shows", async () => {
  const actual = {};
  const expected = {};
  await Promise.all(
    [
      { width: 320, height: 568 },
      phone,
      { width: 414, height: 896 },
      { width: 768, height: 1024 },
      { width: 884, height: 900 },
      desktop,
    ].flatMap((viewport) =>
      Object.entries(views).map(([view, { show, buttons }]) =>
        withPage(
          viewport,
          async (page) => {
            await show(page);
            const key = `${viewport.width}×${viewport.height}, ${view}`;
            const reached = [];
            for (const name of buttons) {
              const button = page.getByRole("button", { name });
              await button.evaluate((element) =>
                element.scrollIntoView({ block: "nearest" }),
              );
              reached.push(
                await button.evaluate((element) => {
                  const box = element.getBoundingClientRect();
                  return element.contains(
                    document.elementFromPoint(
                      box.x + box.width / 2,
                      box.y + box.height / 2,
                    ),
                  )
                    ? element.textContent.trim()
                    : "covered";
                }),
              );
            }
            const [{ whole, overBanner }] = await page.evaluate(readToasts);
            actual[key] = { reached, whole, overBanner };
            expected[key] = { reached: buttons, whole: true, overBanner: 0 };
          },
          { query: "?toasts=1" },
        ),
      ),
    ),
  );
  assert.deepEqual(actual, expected);
});

test("a toast sits above the banner below `lg:`, follows it as it changes view, and goes back to the window's bottom when it closes", async () => {
  const read = (viewport) =>
    withPage(
      viewport,
      async (page) => {
        const gap = async () => {
          const top = await page.evaluate(
            () =>
              document.querySelector("section")?.getBoundingClientRect().top,
          );
          const [{ bottom }] = await page.evaluate(readToasts);
          return {
            aboveBanner:
              top && Math.round(viewport.height - bottom) <= Math.round(top),
            bottom,
          };
        };
        const before = await gap();
        await customise(page);
        const after = await gap();
        await page.getByRole("button", { name: "Close" }).click();
        await page.waitForFunction(() => !document.querySelector("section"));
        const closed = await gap();
        return {
          aboveBanner: [before.aboveBanner, after.aboveBanner],
          moved: after.bottom > before.bottom,
          closed: closed.bottom,
        };
      },
      { query: "?toasts=1" },
    );
  assert.deepEqual(
    {
      "375×667": await read(phone),
      "1023×768": await read({ width: 1023, height: 768 }),
      "1024×768": await read(desktop),
    },
    {
      "375×667": { aboveBanner: [true, true], moved: true, closed: 18 },
      "1023×768": { aboveBanner: [true, true], moved: true, closed: 24 },
      "1024×768": { aboveBanner: [false, false], moved: false, closed: 24 },
    },
  );
});

test("when toasts don't all fit above the banner, the newest is whole and none covers the banner", async () => {
  for (const viewport of [phone, { width: 700, height: 560 }])
    await withPage(
      viewport,
      async (page) => {
        await customise(page);
        const toasts = await page.evaluate(readToasts);
        assert.equal(toasts[0].whole, true);
        assert.ok(
          toasts.some(({ whole }) => !whole),
          "some don't fit",
        );
        // What the viewport cuts off doesn't show or take clicks
        assert.equal(
          await page.evaluate(() => {
            const { left, right, top } = document
              .querySelector("section")
              .getBoundingClientRect();
            return [left + 5, (left + right) / 2, right - 5].every((x) =>
              document.elementFromPoint(x, top + 12)?.closest("section"),
            );
          }),
          true,
        );
      },
      { query: "?toasts=8" },
    );
});

test("with no banner, a toast is 18px from the window's edges below `md:`, and 24px from `md:` up (#384)", async () => {
  const read = (width) =>
    withPage(
      { width, height: 800 },
      async (page) => {
        await page.getByRole("button", { name: "Close" }).click();
        await page.waitForFunction(() => !document.querySelector("section"));
        const [{ left, right, bottom }] = await page.evaluate(readToasts);
        return { left, right, bottom };
      },
      { query: "?toasts=1" },
    );
  assert.deepEqual(
    { 640: await read(640), 767: await read(767), 768: await read(768) },
    {
      640: { left: 18, right: 18, bottom: 18 },
      767: { left: 18, right: 18, bottom: 18 },
      // 384px wide with its padding, in the bottom-right corner
      768: { left: 408, right: 24, bottom: 24 },
    },
  );
});

// Runs in the page: how much of `element` something else covers, as a share
// of the points on a grid over it
function coveredShare(element) {
  const box = element.getBoundingClientRect();
  let covered = 0;
  for (let column = 0; column < 9; column++)
    for (let row = 0; row < 5; row++) {
      const hit = document.elementFromPoint(
        box.left + (box.width * (column + 0.5)) / 9,
        box.top + (box.height * (row + 0.5)) / 5,
      );
      if (!element.closest("section").contains(hit)) covered++;
    }
  return covered / 45;
}

test("in short windows, the Masthead and the Navbar never cover the banner's title or close button, and Tab brings each of its controls into view", async () => {
  const actual = {};
  const expected = {};
  await Promise.all(
    [
      landscape,
      { width: 844, height: 390 },
      { width: 1024, height: 400 },
      { width: 1024, height: 470 },
      { width: 320, height: 256 },
      { width: 320, height: 568 },
    ].map((viewport) =>
      withPage(
        viewport,
        async (page) => {
          await customise(page);
          const key = `${viewport.width}×${viewport.height}`;
          const found = {};
          for (const scrolled of [0, 300]) {
            await page.evaluate((y) => {
              window.scrollTo(0, y);
              document.querySelector("section").scrollTop = 0;
            }, scrolled);
            found[scrolled] = {
              title: await page.locator("section h2").evaluate(coveredShare),
              close: await page
                .getByRole("button", { name: "Close" })
                .evaluate(coveredShare),
            };
          }
          await page.getByRole("button", { name: "Close" }).focus();
          const hidden = [];
          for (let presses = 0; presses < 4; presses++) {
            await page.keyboard.press("Tab");
            if (
              await page
                .evaluateHandle(() => document.activeElement)
                .then((element) => element.evaluate(coveredShare))
            )
              hidden.push(await focused(page));
          }
          actual[key] = { ...found, hidden, last: await focused(page) };
          expected[key] = {
            0: { title: 0, close: 0 },
            300: { title: 0, close: 0 },
            hidden: [],
            last: "Save preferences",
          };
        },
        { query: "?frame" },
      ),
    ),
  );
  assert.deepEqual(actual, expected);
});

test("a window zoomed until it's only 150px tall still shows 128px of the banner, within the window", () =>
  withPage({ width: 320, height: 150 }, async (page) => {
    const { top, height } = await page.evaluate(() => {
      const box = document.querySelector("section").getBoundingClientRect();
      return { top: box.top, height: box.height };
    });
    assert.deepEqual({ top, height }, { top: 4, height: 128 });
  }));

test("a Select's list that opens over the banner shows in front of it", () =>
  withPage(
    phone,
    async (page) => {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.getByRole("combobox").click();
      await page.waitForSelector("[role=listbox]");
      assert.deepEqual(
        await page
          .evaluate(() => {
            const banner = document.querySelector("section");
            // An open list blocks the page, which hides the banner from
            // elementsFromPoint
            banner.style.pointerEvents = "auto";
            const { top } = banner.getBoundingClientRect();
            return [...document.querySelectorAll("[role=option]")]
              .map((option) => option.getBoundingClientRect())
              .filter((box) => box.top >= top)
              .map((box) =>
                document
                  .elementFromPoint(box.x + 20, box.y + box.height / 2)
                  .closest("section")
                  ? "behind"
                  : "in front",
              );
          })
          .then((sides) => [...new Set(sides)]),
        ["in front"],
      );
    },
    { query: "?frame" },
  ));

test("on a phone, tabbing through the page never leaves a focused control's whole height behind the banner", () =>
  withPage(phone, async (page) => {
    await page.focus("#settings");
    const covered = [];
    const visited = [];
    for (let presses = 0; presses < 40; presses++) {
      await page.keyboard.press("Tab");
      // The page's controls run its full width, so their ends show in the
      // banner's 18px side margins. Only their tops and bottoms are compared:
      // a control is covered when the banner overlaps it and spans its whole
      // height.
      const { id, hidden } = await page.evaluate(() => {
        const element = document.activeElement;
        const banner = document.querySelector("section");
        const box = element.getBoundingClientRect();
        const over = banner.getBoundingClientRect();
        return {
          id: element.id,
          hidden:
            !banner.contains(element) &&
            box.left < over.right &&
            box.right > over.left &&
            box.top >= over.top &&
            box.bottom <= over.bottom,
        };
      });
      if (!id.startsWith("control-")) break;
      visited.push(id);
      if (hidden) covered.push(id);
    }
    assert.equal(visited.length, 24);
    assert.deepEqual(covered, []);
  }));

for (const [name, viewport] of [
  ["on a phone", phone],
  ["on desktop", desktop],
])
  test(`${name}, the page's inline scroll padding and \`<body>\`'s inline padding are the banner's height plus its bottom gap, before and after Customise makes it taller`, () =>
    withPage(viewport, async (page) => {
      const before = await page.evaluate(readPadding);
      await page.getByRole("button", { name: "Customise" }).click();
      await frames(page);
      const afterCustomise = await page.evaluate(readPadding);
      assert.ok(afterCustomise.needed > before.needed, "Customise is taller");
      assert.ok(paddingsMatchBanner(before), JSON.stringify(before));
      assert.ok(
        paddingsMatchBanner(afterCustomise),
        JSON.stringify(afterCustomise),
      );
    }));

// The Customise view in a short window: whether the banner's top is in the
// window, its bottom gap, and whether its content overflows it and scrolls
// inside it
const readCappedCustomise = (viewport) =>
  withPage(viewport, async (page) => {
    await page.getByRole("button", { name: "Customise" }).click();
    await frames(page);
    return page.evaluate(() => {
      const section = document.querySelector("section");
      const { top, bottom } = section.getBoundingClientRect();
      section.scrollTop = 100;
      return {
        topInWindow: top >= 0,
        bottomGap: Math.round((window.innerHeight - bottom) * 100) / 100,
        overflows: section.scrollHeight > section.clientHeight,
        scrolled: section.scrollTop > 0,
      };
    });
  });

test("in landscape on a phone and in short desktop windows, the Customise view fits the window above the banner's bottom gap, and its content scrolls inside it once it reaches the cap", async () => {
  const capped = { topInWindow: true, overflows: true, scrolled: true };
  // The page loads no web fonts. At 1024×400 the Customise view is about as
  // tall as the cap, so whether it overflows depends on the fonts installed:
  // it does in Inter and doesn't in DejaVu Sans. Only its top and bottom gap
  // are compared there. At 1024×300 it overflows in either.
  const { topInWindow, bottomGap } = await readCappedCustomise({
    width: 1024,
    height: 400,
  });
  assert.deepEqual(
    {
      landscape: await readCappedCustomise(landscape),
      "1024×400": { topInWindow, bottomGap },
      "1024×300": await readCappedCustomise({ width: 1024, height: 300 }),
    },
    {
      landscape: { ...capped, bottomGap: 18 },
      "1024×400": { topInWindow: true, bottomGap: 24 },
      "1024×300": { ...capped, bottomGap: 24 },
    },
  );
});

test("after the page is scrolled down, clicking Accept all closes the banner without scrolling the page", () =>
  withPage(desktop, async (page) => {
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.getByRole("button", { name: "Accept all" }).click();
    await page.waitForFunction(() => !document.querySelector("section"));
    assert.deepEqual(
      await page.evaluate(() => ({
        scrollY: window.scrollY,
        // With nothing to return to, focus goes to SkipLink, after it
        focused: document.activeElement.id,
        openChanges: window.openChanges,
      })),
      { scrollY: 400, focused: "skip", openChanges: [false] },
    );
  }));

test('a close control leaves the banner in the document with `data-state="closed"` until its exit animation ends', () =>
  withPage(
    desktop,
    async (page) => {
      // Once it has slid in
      await page.waitForFunction(() =>
        document
          .querySelector("section")
          .getAnimations()
          .every((animation) => animation.playState === "finished"),
      );
      await page.getByRole("button", { name: "Reject all" }).click();
      const closing = await page.evaluate(() => {
        const section = document.querySelector("section");
        return {
          state: section?.dataset.state,
          animating: section
            ?.getAnimations()
            .some((animation) => animation.playState === "running"),
        };
      });
      await page.waitForFunction(() => !document.querySelector("section"), {
        timeout: 2000,
      });
      assert.deepEqual(closing, { state: "closed", animating: true });
    },
    { animate: true },
  ));

// Closes the banner with Accept all and opens it again from the page's
// Cookie settings button, with `input`: "keyboard" presses Enter on each,
// "click" clicks each
async function reopen(page, input) {
  assert.ok(["keyboard", "click"].includes(input));
  const acceptAll = page.getByRole("button", { name: "Accept all" });
  const settings = page.locator("#settings");
  if (input === "keyboard") await acceptAll.press("Enter");
  else await acceptAll.click();
  await page.waitForFunction(() => !document.querySelector("section"));
  if (input === "keyboard") {
    await settings.focus();
    await page.keyboard.press("Enter");
  } else await settings.click();
  await page.waitForSelector("section[data-state=open]");
}

// Runs in the page: whether the banner's section has focus, and the outline
// it draws, as "<style> <width>", or "none" when it draws none: when its
// computed outline-style is `none` or its outline-width 0
function readSection() {
  const section = document.querySelector("section");
  const { outlineStyle, outlineWidth } = getComputedStyle(section);
  return {
    focused: document.activeElement === section,
    outline:
      outlineStyle === "none" || parseFloat(outlineWidth) === 0
        ? "none"
        : `${outlineStyle} ${outlineWidth}`,
  };
}

// The banner's section as it opens on the page's load, which doesn't move
// focus; as it opens again from the keyboard, Enter on the page's Cookie
// settings button after Enter on Accept all closed it, which moves focus to
// it; and after Tab moves focus on to its close cross
async function readSectionStates(page) {
  const states = { "opened on load": await page.evaluate(readSection) };
  await reopen(page, "keyboard");
  states["opened by keyboard"] = await page.evaluate(readSection);
  await page.keyboard.press("Tab");
  states["after Tab"] = await page.evaluate(readSection);
  return states;
}

test("under forced colours, the banner's section draws no outline while focus is elsewhere, and a 2px one while it holds focus after the keyboard opened the banner", () =>
  withPage(
    desktop,
    async (page) => {
      assert.deepEqual(await readSectionStates(page), {
        "opened on load": { focused: false, outline: "none" },
        "opened by keyboard": { focused: true, outline: "solid 2px" },
        "after Tab": { focused: false, outline: "none" },
      });
    },
    { forcedColors: "active" },
  ));

test("in normal colours, the banner's section draws no outline, even while it holds focus after the keyboard opened the banner", () =>
  withPage(desktop, async (page) => {
    assert.deepEqual(await readSectionStates(page), {
      "opened on load": { focused: false, outline: "none" },
      "opened by keyboard": { focused: true, outline: "none" },
      "after Tab": { focused: false, outline: "none" },
    });
  }));

// Runs in the page: whether the banner's section has focus, whether that
// focus matches `:focus-visible`, and whether it draws the focus ring, the
// only inset layer in its box-shadow
function readRing() {
  const section = document.querySelector("section");
  return {
    focused: document.activeElement === section,
    focusVisible: section.matches(":focus-visible"),
    ring: getComputedStyle(section).boxShadow.includes("inset"),
  };
}

// Screenshots the banner and 6px around it, blurs its section, screenshots
// it again, and returns how many pixels differ between the two
async function blurAndCountChangedPixels(page) {
  const clip = await page.evaluate(() => {
    const { left, top, right, bottom } = document
      .querySelector("section")
      .getBoundingClientRect();
    const x = Math.max(0, Math.floor(left) - 6);
    const y = Math.max(0, Math.floor(top) - 6);
    return {
      x,
      y,
      width: Math.min(innerWidth, Math.ceil(right) + 6) - x,
      height: Math.min(innerHeight, Math.ceil(bottom) + 6) - y,
    };
  });
  const before = await page.screenshot({ clip });
  await page.evaluate(() => document.querySelector("section").blur());
  const after = await page.screenshot({ clip });
  return page.evaluate(
    async (sources) => {
      const [a, b] = await Promise.all(
        sources.map(async (src) => {
          const image = new Image();
          image.src = src;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let changed = 0;
      for (let i = 0; i < a.length; i += 4)
        if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2])
          changed++;
      return changed;
    },
    [before, after].map(
      (png) => `data:image/png;base64,${png.toString("base64")}`,
    ),
  );
}

// Each theme, on a phone and on desktop
const ringCases = [
  ["light, on a phone", "light", phone],
  ["light, on desktop", "light", desktop],
  ["dark, on a phone", "dark", phone],
  ["dark, on desktop", "dark", desktop],
];

const setTheme = (page, theme) =>
  page.evaluate(
    (dark) => document.documentElement.classList.toggle("dark", dark),
    theme === "dark",
  );

// The 3px inset ring changes about 4,000 pixels of the banner at each size
// (#272), so a stray pixel or two wouldn't pass for it
const ringPixels = 1000;

test("opened by the keyboard, the banner's section draws the focus ring, inset, while it holds focus, in both themes, on a phone and on desktop, and not once Tab moves focus on", async () => {
  const actual = {};
  const expected = {};
  for (const [label, theme, viewport] of ringCases) {
    actual[label] = await withPage(viewport, async (page) => {
      await setTheme(page, theme);
      await reopen(page, "keyboard");
      const opened = await page.evaluate(readRing);
      await page.keyboard.press("Tab");
      const afterTab = await page.evaluate(readRing);
      // Back on the section, as the keyboard left it, to compare its pixels
      // focused and blurred, with the close cross's ring gone
      await page.evaluate(() =>
        document.querySelector("section").focus({ focusVisible: true }),
      );
      const changed = await blurAndCountChangedPixels(page);
      return {
        opened,
        "after Tab": afterTab,
        [`over ${ringPixels} pixels change on blur`]: changed > ringPixels,
      };
    });
    expected[label] = {
      opened: { focused: true, focusVisible: true, ring: true },
      "after Tab": { focused: false, focusVisible: false, ring: false },
      [`over ${ringPixels} pixels change on blur`]: true,
    };
  }
  assert.deepEqual(actual, expected);
});

test("opened on the page's load or by a click, the banner's section draws no focus ring, in both themes, on a phone and on desktop", async () => {
  const actual = {};
  const expected = {};
  for (const [label, theme, viewport] of ringCases) {
    actual[label] = await withPage(viewport, async (page) => {
      await setTheme(page, theme);
      const onLoad = await page.evaluate(readRing);
      await reopen(page, "click");
      return {
        "opened on load": onLoad,
        "opened by a click": await page.evaluate(readRing),
        "pixels that change on blur": await blurAndCountChangedPixels(page),
      };
    });
    expected[label] = {
      "opened on load": { focused: false, focusVisible: false, ring: false },
      "opened by a click": { focused: true, focusVisible: false, ring: false },
      "pixels that change on blur": 0,
    };
  }
  assert.deepEqual(actual, expected);
});
