// CookieBanner in Chromium, with real mouse and keyboard input, on the
// compiled stylesheet. It's a page region, not a dialog (ADR-0009): the
// first click outside it reaches its target and leaves it open, and Tab and
// Shift+Tab leave it in DOM order. It sits where the guideline puts it
// (#195): below `md:` it stretches across the window, 18px from its left,
// right and bottom edges, and from `md:` up it's 500px wide in the
// bottom-left corner, 24px from the left and bottom edges. Its action row
// still stacks below `sm:`, and with a toast shown on desktop, a click on
// each of its buttons reaches that button. While it's shown, it pads the
// page's scroll area and `<body>` by its height and bottom gap, on a phone
// and on desktop, so tabbing through a phone's page never leaves a focused
// control's whole height behind it, even after Customise makes it taller. In
// landscape on a phone and in short desktop windows it stays above its
// bottom gap and scrolls inside. Closing it doesn't scroll the page, and it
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
// With `toast`, the page shows a toast too. `forcedColors` is Playwright's
// option, "active" for forced colours. Nothing logs an error or a warning.
async function withPage(
  viewport,
  use,
  { animate = false, toast = false, forcedColors = "none" } = {},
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
    const url = toast ? `${pageUrl}?toast` : pageUrl;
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

test("with a toast shown on desktop, a click at the centre of each of the default view's buttons reaches that button", () =>
  withPage(
    desktop,
    async (page) => {
      await page.waitForSelector("ol > li[data-state=open]");
      // Each click is recorded and stopped before React sees it, so the
      // banner stays open in its default view
      await page.evaluate(() => {
        window.reached = [];
        window.addEventListener(
          "click",
          (event) => {
            const button = event.target.closest("button");
            window.reached.push(
              button ? button.textContent.trim() : event.target.tagName,
            );
            event.stopPropagation();
          },
          true,
        );
      });
      const names = ["Accept all", "Reject all", "Customise"];
      for (const name of names) {
        const box = await page.getByRole("button", { name }).boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      }
      assert.deepEqual(await page.evaluate(() => window.reached), names);
    },
    { toast: true },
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
  await page.getByRole("button", { name: "Accept all" }).press("Enter");
  await page.waitForFunction(() => !document.querySelector("section"));
  await page.focus("#settings");
  await page.keyboard.press("Enter");
  await page.waitForSelector("section[data-state=open]");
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

// Closes the banner with Accept all and opens it again from the page's
// Cookie settings button: with Enter on each, or with a click on each
async function reopen(page, input) {
  const acceptAll = page.getByRole("button", { name: "Accept all" });
  const settings = page.locator("#settings");
  if (input === "keyboard") {
    await acceptAll.press("Enter");
    await page.waitForFunction(() => !document.querySelector("section"));
    await settings.focus();
    await page.keyboard.press("Enter");
  } else {
    await acceptAll.click();
    await page.waitForFunction(() => !document.querySelector("section"));
    await settings.click();
  }
  await page.waitForSelector("section[data-state=open]");
}

// How many pixels of the banner and 6px around it change when its section
// loses focus: a screenshot as it is, then one after blurring the section
async function pixelsBlurChanges(page) {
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
  const focusedShot = await page.screenshot({ clip });
  await page.evaluate(() => document.querySelector("section").blur());
  const blurredShot = await page.screenshot({ clip });
  return page.evaluate(
    async (sources) => {
      const pixels = await Promise.all(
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
      for (let i = 0; i < pixels[0].length; i += 4)
        if (
          pixels[0][i] !== pixels[1][i] ||
          pixels[0][i + 1] !== pixels[1][i + 1] ||
          pixels[0][i + 2] !== pixels[1][i + 2]
        )
          changed++;
      return changed;
    },
    [focusedShot, blurredShot].map(
      (png) => `data:image/png;base64,${png.toString("base64")}`,
    ),
  );
}

const ringCases = [
  ["light", "on a phone", phone],
  ["light", "on desktop", desktop],
  ["dark", "on a phone", phone],
  ["dark", "on desktop", desktop],
];

// Opens the page at `viewport` in `theme`, then reopens the banner with
// `input` and runs `use` on the page
const withReopened = (theme, viewport, input, use) =>
  withPage(viewport, async (page) => {
    await page.evaluate(
      (dark) => document.documentElement.classList.toggle("dark", dark),
      theme === "dark",
    );
    await reopen(page, input);
    return use(page);
  });

test("opened by the keyboard, the banner's section draws the focus ring while it holds focus, inset, in both themes, on a phone and on desktop, and not once Tab moves focus on (#272)", async () => {
  const actual = {};
  const expected = {};
  for (const [theme, width, viewport] of ringCases) {
    const name = `${theme}, ${width}`;
    actual[name] = await withReopened(
      theme,
      viewport,
      "keyboard",
      async (page) => {
        const opened = await page.evaluate(readRing);
        const changed = await pixelsBlurChanges(page);
        // Back to the section, as the keyboard left it, then on to the cross
        await page.evaluate(() =>
          document.querySelector("section").focus({ focusVisible: true }),
        );
        await page.keyboard.press("Tab");
        return {
          opened,
          "pixels blurring changes": changed > 0,
          "after Tab": await page.evaluate(readRing),
        };
      },
    );
    expected[name] = {
      opened: { focused: true, focusVisible: true, ring: true },
      "pixels blurring changes": true,
      "after Tab": { focused: false, focusVisible: false, ring: false },
    };
  }
  assert.deepEqual(actual, expected);
});

test("opened on the page's load or by a click, the banner's section draws no focus ring, in both themes, on a phone and on desktop (#272)", async () => {
  const actual = {};
  const expected = {};
  for (const [theme, width, viewport] of ringCases) {
    const name = `${theme}, ${width}`;
    actual[name] = await withPage(viewport, async (page) => {
      await page.evaluate(
        (dark) => document.documentElement.classList.toggle("dark", dark),
        theme === "dark",
      );
      const onLoad = await page.evaluate(readRing);
      await reopen(page, "click");
      return {
        "opened on load": onLoad,
        "opened by a click": await page.evaluate(readRing),
        "pixels blurring changes": await pixelsBlurChanges(page),
      };
    });
    expected[name] = {
      "opened on load": { focused: false, focusVisible: false, ring: false },
      "opened by a click": { focused: true, focusVisible: false, ring: false },
      "pixels blurring changes": 0,
    };
  }
  assert.deepEqual(actual, expected);
});
