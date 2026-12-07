// A non-text control draws its focus ring, and its `fr-gap` band if it's
// filled (#264), on keyboard focus only, not after a mouse click or a touch
// tap (#265). That covers Button and the controls built on it, such as a
// Pagination page button, the Calendar's days and the Dialog's close cross,
// and Checkbox, the Masthead's trigger, the CookieBanner's close cross, the
// Switch, TabsTrigger and SelectTrigger. A click or tap leaves the control
// focused, not `:focus-visible`, with no ring or band in its box-shadow, on
// a fresh page and after earlier keyboard use. Keyboard focus, from Tab or
// from arrow keys in Tabs and the Calendar grid, draws the ring and band it
// always has, and so does a key press after a click.
//
// Radix Tabs focuses a pressed trigger by script, and Chromium matches
// `:focus-visible` on script focus unless the last focus came from the mouse,
// so TabsTrigger focuses the trigger itself first, with
// `focus({ focusVisible: false })`. It does so only on a press Radix would
// focus on: the primary button, Ctrl up, on an enabled trigger whose author's
// `onMouseDown` didn't cancel it. Script focus elsewhere follows the browser:
// a Dialog opened by a mouse click autofocuses its close cross without a
// ring, and one opened by Enter with one.
//
// Text-entry controls still ring on a click: Input, TextArea, DateField,
// TimeField, SearchBar and the active InputOTP slot. Under forced colours,
// which drop box-shadows, each non-text control draws no outline at rest and
// a visible 2px one on keyboard focus.
//
// The page is focus-ring-pointer.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";
import { colours } from "./field-looks.mjs";

const pageSource = fileURLToPath(
  new URL("./focus-ring-pointer.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

const viewport = { width: 1200, height: 1600 };
// An empty part of the page, where the pointer rests
const away = { x: 1150, y: 1550 };

const day = (date) => `[data-test=calendar] td[data-day="${date}"] > button`;
const tab = (value) => `[data-test=tab-${value}]`;

/**
 * Each non-text control:
 * - `focus`: the element that takes focus
 * - `ring`: the element that draws the ring and the forced-colours outline,
 *   if not the focused one
 * - `look`: the ring keyboard focus draws: by default 3px of `fr-primary`;
 *   `filled`, a 2px ring outside a 2px `fr-gap` band; `inset`, 3px inside;
 *   `tab`, 2px
 * - `from` and `keys`: where Tab stops, and the keys that then move keyboard
 *   focus to the control, if Tab doesn't reach it
 */
const controls = [
  {
    name: "Button, primary-fill",
    focus: "[data-test=primary-fill]",
    look: "filled",
  },
  {
    name: "Button, danger-fill",
    focus: "[data-test=danger-fill]",
    look: "filled",
  },
  { name: "Button, default-outline", focus: "[data-test=default-outline]" },
  { name: "Button, default-ghost", focus: "[data-test=default-ghost]" },
  {
    name: "Pagination, a page button",
    focus: '[data-test=pagination] button[aria-label="page 2"]',
  },
  { name: "Checkbox, unchecked", focus: "[data-test=unchecked]" },
  { name: "Checkbox, checked", focus: "[data-test=checked]", look: "filled" },
  {
    name: "MastheadTrigger",
    focus: "[data-test=masthead-trigger]",
    look: "inset",
  },
  {
    name: "CookieBanner's close cross",
    focus: "[data-test=cookie-banner] > button",
  },
  {
    name: "Calendar, the selected day",
    focus: day("2026-10-14"),
    look: "filled",
  },
  {
    name: "Calendar, a day",
    focus: day("2026-10-15"),
    from: day("2026-10-14"),
    keys: ["ArrowRight"],
  },
  { name: "Switch, off", focus: "#switch-off", ring: "#switch-off + span" },
  {
    name: "Switch, on",
    focus: "#switch-on",
    ring: "#switch-on + span",
    look: "filled",
  },
  {
    name: "TabsTrigger",
    focus: tab("two"),
    from: tab("one"),
    keys: ["ArrowRight"],
    look: "tab",
  },
  { name: "SelectTrigger", focus: "[data-test=select-trigger]" },
];
const control = (name) => controls.find((control) => control.name === name);

let browser;
let decoder;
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
      define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
      logLevel: "silent",
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  const script = bundle.outputFiles[0].text.replaceAll(
    "</script",
    "<\\/script",
  );
  // Transitions and animations off, so each state reads as it ends
  html = `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
  decoder = await browser.newPage();
});
after(() => browser?.close());

// Compares only the entries that differ, so a failure lists just those
function assertEntries(actual, expected) {
  const differ = Object.keys({ ...actual, ...expected }).filter(
    (key) => !isDeepStrictEqual(actual[key], expected[key]),
  );
  const pick = (entries) =>
    Object.fromEntries(differ.map((key) => [key, entries[key]]));
  assert.deepEqual(pick(actual), pick(expected));
}

// Opens a fresh page in a context of its own, in `theme`, and runs `use` on
// it. Nothing on the page has had focus yet, by mouse or keyboard.
// `forcedColors` and `hasTouch` are Playwright's context options.
async function withPage(
  theme,
  use,
  { forcedColors = "none", hasTouch = false } = {},
) {
  const context = await browser.newContext({
    viewport,
    forcedColors,
    hasTouch,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setContent(html);
    // The CookieBanner mounts after an effect
    await page.waitForSelector("[data-test=cookie-banner][data-state=open]");
    await page.waitForSelector(day("2026-10-14"));
    await page.evaluate(
      (dark) => document.documentElement.classList.toggle("dark", dark),
      theme === "dark",
    );
    await page.mouse.move(away.x, away.y);
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// Presses Tab until `selector` has focus
async function tabTo(page, selector) {
  for (let presses = 0; presses < 100; presses++) {
    if (
      await page.evaluate((s) => !!document.activeElement?.matches(s), selector)
    )
      return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab never reaches ${selector}`);
}

// Gives a control keyboard focus: Tab to it, or to `from`, then `keys`.
// Radix Tabs and react-day-picker move focus after an arrow key, so this
// waits for focus to land.
async function focusByKeyboard(page, { focus, from, keys = [] }) {
  await tabTo(page, from ?? focus);
  for (const key of keys) await page.keyboard.press(key);
  await page.waitForFunction((s) => document.activeElement?.matches(s), focus);
}

// The middle of `selector`'s first box, in the page
const middleOf = (page, selector) =>
  page.$eval(selector, (element) => {
    const { x, y, width, height } = element.getClientRects()[0];
    return { x: x + width / 2, y: y + height / 2 };
  });

// A real mouse click on the middle of `selector`: a press and a release
// there, of the left button unless `button` says otherwise
async function click(page, selector, { button = "left" } = {}) {
  const { x, y } = await middleOf(page, selector);
  await page.mouse.move(x, y);
  await page.mouse.down({ button });
  await page.mouse.up({ button });
}

// Moves focus off the page's controls and the pointer away
async function rest(page) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(away.x, away.y);
}

// Runs in the page: whether `focus` has focus and matches `:focus-visible`,
// and the ring layers in `ring`'s box-shadow: spread-only layers that aren't
// Tailwind's empty, transparent ones. A band is one of those too.
function readFocus({ focus, ring }) {
  const layers = getComputedStyle(document.querySelector(ring))
    .boxShadow.split(/,(?![^(]*\))/)
    .map((layer) => layer.trim())
    .filter(
      (layer) =>
        /^rgba?\([^)]*\) 0px 0px 0px [\d.]+px( inset)?$/.test(layer) &&
        !layer.startsWith("rgba(0, 0, 0, 0)"),
    );
  const focused = document.querySelector(focus);
  return {
    focused: document.activeElement === focused,
    focusVisible: focused.matches(":focus-visible"),
    ring: layers,
  };
}

const read = (page, { focus, ring = focus }) =>
  page.evaluate(readFocus, { focus, ring });

// The ring layers a control's `look` draws on keyboard focus, in `theme`
function ringOf({ look }, theme) {
  const { "fr-primary": primary, "fr-gap": gap } = colours[theme];
  switch (look) {
    case "filled":
      return [`${gap} 0px 0px 0px 2px`, `${primary} 0px 0px 0px 4px`];
    case "inset":
      return [`${primary} 0px 0px 0px 3px inset`];
    case "tab":
      return [`${primary} 0px 0px 0px 2px`];
    default:
      return [`${primary} 0px 0px 0px 3px`];
  }
}

// Focused by a click or a tap: focused, not `:focus-visible`, no ring
const pointerFocus = { focused: true, focusVisible: false, ring: [] };

const themes = ["light", "dark"];

// The clicks: one on each control, and on TabsTrigger after a key press or a
// click on another trigger as well. `before` runs on the fresh page first.
const clicks = [
  ...controls
    .filter(({ name }) => name !== "SelectTrigger")
    .map((control) => ({
      ...control,
      name:
        control.name === "TabsTrigger"
          ? "TabsTrigger, on a fresh page"
          : control.name,
      // A click on the Switch's track focuses its checkbox
      pointer: control.ring,
    })),
  {
    ...control("TabsTrigger"),
    name: "TabsTrigger, after a key press",
    before: (page) => page.keyboard.press("Shift"),
  },
  {
    ...control("TabsTrigger"),
    name: "TabsTrigger, after a click on another trigger",
    before: (page) => click(page, tab("one")),
  },
];

test("a mouse click focuses each non-text control without a ring or band, on a fresh page, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    for (const control of clicks)
      await withPage(theme, async (page) => {
        await control.before?.(page);
        await click(page, control.pointer ?? control.focus);
        const key = `${control.name} (${theme})`;
        actual[key] = await read(page, control);
        expected[key] = pointerFocus;
      });
  assertEntries(actual, expected);
});

test("a touch tap focuses Button, Checkbox, the Switch and TabsTrigger without a ring or band, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    for (const name of [
      "Button, primary-fill",
      "Checkbox, unchecked",
      "Switch, off",
      "Switch, on",
      "TabsTrigger",
    ])
      await withPage(
        theme,
        async (page) => {
          const tapped = control(name);
          const { x, y } = await middleOf(page, tapped.ring ?? tapped.focus);
          await page.touchscreen.tap(x, y);
          actual[`${name} (${theme})`] = await read(page, tapped);
          expected[`${name} (${theme})`] = pointerFocus;
        },
        { hasTouch: true },
      );
  assertEntries(actual, expected);
});

test("keyboard focus draws each non-text control's ring, and its band if it's filled, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      for (const control of controls) {
        const key = `${control.name} (${theme})`;
        await rest(page);
        await focusByKeyboard(page, control);
        actual[key] = await read(page, control);
        expected[key] = {
          focused: true,
          focusVisible: true,
          ring: ringOf(control, theme),
        };
      }
    });
  assertEntries(actual, expected);
});

test("a Shift press after a mouse click on a Button draws its ring, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    for (const name of ["Button, primary-fill", "Button, default-outline"])
      await withPage(theme, async (page) => {
        const button = control(name);
        await click(page, button.focus);
        await page.keyboard.press("Shift");
        actual[`${name} (${theme})`] = await read(page, button);
        expected[`${name} (${theme})`] = {
          focused: true,
          focusVisible: true,
          ring: ringOf(button, theme),
        };
      });
  assertEntries(actual, expected);
});

// Runs in the page: what has focus, by its `data-test`, and which tab of
// each Tabs is selected
function readTabs() {
  return {
    focused: document.activeElement?.dataset.test ?? "nothing",
    selected: [...document.querySelectorAll("[role=tab][aria-selected=true]")]
      .map((tab) => tab.dataset.test)
      .join(" "),
  };
}

test("TabsTrigger calls its author's onMouseDown once per press", () =>
  withPage("light", async (page) => {
    await click(page, tab("two"));
    await click(page, tab("one"));
    await click(page, tab("one"));
    assert.deepEqual(await page.evaluate(() => window.presses), [
      "two",
      "one",
      "one",
    ]);
  }));

test("a press on a TabsTrigger whose author's onMouseDown calls preventDefault() neither focuses nor selects it", () =>
  withPage("light", async (page) => {
    await page.evaluate(() => document.activeElement?.blur());
    await click(page, "[data-test=tab-cancelled]");
    assert.deepEqual(await page.evaluate(readTabs), {
      focused: "nothing",
      selected: "tab-one tab-a",
    });
  }));

// As on main: a right or middle press and a Ctrl+press leave focus where it
// was. A disabled trigger takes no press, so the press lands on the tab list,
// which hands focus to its selected trigger.
test("a press on a disabled TabsTrigger, a right or middle press and a Ctrl+press neither focus nor select the pressed trigger", async () => {
  const presses = {
    "a press on a disabled trigger": [
      (page) => click(page, tab("three")),
      "tab-one",
    ],
    "a right press": [
      (page) => click(page, tab("two"), { button: "right" }),
      "nothing",
    ],
    "a middle press": [
      (page) => click(page, tab("two"), { button: "middle" }),
      "nothing",
    ],
    "a Ctrl+press": [
      async (page) => {
        await page.keyboard.down("Control");
        await click(page, tab("two"));
        await page.keyboard.up("Control");
      },
      "nothing",
    ],
  };
  const actual = {};
  const expected = {};
  for (const [name, [press, focused]] of Object.entries(presses))
    await withPage("light", async (page) => {
      await page.evaluate(() => document.activeElement?.blur());
      await press(page);
      actual[name] = await page.evaluate(readTabs);
      expected[name] = { focused, selected: "tab-one tab-a" };
    });
  assertEntries(actual, expected);
});

test("after a mouse click on a TabsTrigger, ArrowRight draws the ring on the next enabled trigger, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      await click(page, tab("two"));
      await page.keyboard.press("ArrowRight");
      // Past the disabled third trigger
      await page.waitForFunction(
        (s) => document.activeElement?.matches(s),
        tab("four"),
      );
      actual[theme] = await read(page, { focus: tab("four") });
      expected[theme] = {
        focused: true,
        focusVisible: true,
        ring: ringOf({ look: "tab" }, theme),
      };
    });
  assertEntries(actual, expected);
});

test("a Dialog whose only focusable control is its close cross autofocuses it without a ring when a mouse click opens it, and with one when Enter does, in both themes", async () => {
  const trigger = "[data-test=dialog-trigger]";
  const cross = "[data-test=dialog] > button";
  const opens = {
    "a mouse click": (page) => click(page, trigger),
    Enter: async (page) => {
      await tabTo(page, trigger);
      await page.keyboard.press("Enter");
    },
  };
  const actual = {};
  const expected = {};
  for (const theme of themes)
    for (const [how, open] of Object.entries(opens))
      await withPage(theme, async (page) => {
        await open(page);
        await page.waitForFunction(
          (s) => document.activeElement?.matches(s),
          cross,
        );
        actual[`${how} (${theme})`] = await read(page, { focus: cross });
        expected[`${how} (${theme})`] =
          how === "Enter"
            ? { focused: true, focusVisible: true, ring: ringOf({}, theme) }
            : pointerFocus;
      });
  assertEntries(actual, expected);
});

test("a mouse click on Input, TextArea, DateField, TimeField, SearchBar and InputOTP still draws its ring, in both themes", async () => {
  const fields = [
    { name: "Input", focus: "[data-test=input]" },
    { name: "TextArea", focus: "[data-test=textarea]" },
    {
      name: "DateField",
      focus: "[data-test=date-field]",
      ring: "div:has(> [data-test=date-field])",
    },
    {
      name: "TimeField",
      focus: "[data-test=time-field]",
      ring: "div:has(> [data-test=time-field])",
    },
    {
      name: "SearchBar",
      focus: "[data-test=search-bar] input",
      ring: "[data-test=search-bar]",
    },
    {
      // The active slot, the first, rings
      name: "InputOTP",
      focus: "input[data-test=otp]",
      ring: "[data-input-otp-container]:has(input[data-test=otp]) > :first-child",
    },
  ];
  const actual = {};
  const expected = {};
  for (const theme of themes)
    for (const field of fields)
      await withPage(theme, async (page) => {
        await click(page, field.focus);
        const { focused, ring } = await read(page, field);
        actual[`${field.name} (${theme})`] = { focused, ring };
        expected[`${field.name} (${theme})`] = {
          focused: true,
          ring: ringOf({}, theme),
        };
      });
  assertEntries(actual, expected);
});

// Runs in the page: the outline `selector` draws, as "<style> <width>", or
// "none" when it draws none, and a point mid-way along each side of its band,
// which starts `outline-offset` out from the border box
function readOutline(selector) {
  const element = document.querySelector(selector);
  const { outlineStyle, outlineWidth, outlineOffset } =
    getComputedStyle(element);
  const width = parseFloat(outlineWidth);
  const { left, top, right, bottom } = element.getBoundingClientRect();
  const out = parseFloat(outlineOffset) + width / 2;
  const x = Math.floor((left + right) / 2);
  const y = Math.floor((top + bottom) / 2);
  return {
    outline:
      outlineStyle === "none" || width === 0
        ? "none"
        : `${outlineStyle} ${outlineWidth}`,
    band: [
      { x, y: Math.floor(top - out) },
      { x, y: Math.floor(bottom + out) },
      { x: Math.floor(left - out), y },
      { x: Math.floor(right + out), y },
    ],
  };
}

// The colour of each point on the page, as [r, g, b] from 0 to 255
async function sample(page, points) {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const clip = {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs) + 1,
    height: Math.max(...ys) - Math.min(...ys) + 1,
  };
  const png = await page.screenshot({ clip });
  return decoder.evaluate(
    async ({ src, points }) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      return points.map(({ x, y }) => [
        ...context.getImageData(x, y, 1, 1).data.slice(0, 3),
      ]);
    },
    {
      src: `data:image/png;base64,${png.toString("base64")}`,
      points: points.map(({ x, y }) => ({ x: x - clip.x, y: y - clip.y })),
    },
  );
}

test("under forced colours, each non-text control, the Switch's track included, draws no outline at rest and a visible 2px outline on keyboard focus, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(
      theme,
      async (page) => {
        for (const control of controls) {
          const selector = control.ring ?? control.focus;
          // Focused, then at rest: the band's pixels change on at least one
          // side, where the outline covers them. Each control is focused once,
          // as a second Tab into the Calendar finds no day to stop on.
          await rest(page);
          await focusByKeyboard(page, control);
          const { outline, band } = await page.evaluate(readOutline, selector);
          const after = await sample(page, band);
          await rest(page);
          const atRest = await page.evaluate(readOutline, selector);
          const before = await sample(page, band);
          actual[`${control.name} (${theme})`] = {
            atRest: atRest.outline,
            focused: outline,
            visible: band.some((_, i) =>
              before[i].some((c, j) => Math.abs(c - after[i][j]) >= 40),
            ),
          };
          expected[`${control.name} (${theme})`] = {
            atRest: "none",
            focused: "solid 2px",
            visible: true,
          };
        }
      },
      { forcedColors: "active" },
    );
  assertEntries(actual, expected);
});
