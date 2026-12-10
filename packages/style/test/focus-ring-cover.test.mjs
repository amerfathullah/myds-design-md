// A focused control shows its whole focus ring, or its forced-colours
// outline, on all four sides, whatever state its neighbours are in (#283),
// and wherever it sits in a box that clips its overflow (#284).
// The ring is a box-shadow drawn outside the control, so it paints with the
// control's background; a neighbour that paints later paints over it: one
// later in the tree, as the Calendar's day cells are, a positioned one, as
// the Navbar's dropdown item was at every width and the Input's field
// wrapper is, or one that forms a stacking context, as an `opacity-50`
// outside day does. So the Calendar's days, months and years, a Navbar
// mobile menu's dropdown trigger, and an InputAddon are lifted above their
// neighbours while they have focus, as AccordionItem and InputOTP's active
// slot already are. Each lift stays inside its component: an overlay at
// `z-index: 5`, as a sticky header would be, stays above a focused day and a
// focused addon.
//
// A box that clips its overflow cuts off the side of a ring at its edge, and
// no z-index helps: the ring needs room inside it. So below `xl:`, a mobile
// menu's dropdown item ends 12px inside the list's scrolling edge, as the
// top-level items do; the Calendar's year view keeps 4px of room on each
// side of its grid and above and below a year the keyboard scrolls to; and a
// Link at the start of a DataTable cell takes the 4px inset the DataTable
// docs give it, in the first column, in a collapsed widenable column, and
// after a left-pinned column, whose sticky cell would paint over it.
//
// The test moves focus with Tab and the arrow keys, as a keyboard user does,
// puts each neighbour in its filled state, a selected day, a range, an open
// dropdown or the pointer resting on it, and reads the pixels Chromium paints
// across the ring in the middle of each side. Every ring pixel there is the
// ring's colour, in light and dark. Under forced colours, which drop the
// box-shadow, the outline's pixels there are the outline's colour.
//
// The Calendar and Input are on focus-ring-cover.page.jsx, and the Navbar on
// navbar.page.jsx: the React components themselves, bundled with esbuild, on
// the stylesheet the Tailwind import compiles for full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSources = {
  cover: fileURLToPath(new URL("./focus-ring-cover.page.jsx", import.meta.url)),
  navbar: fileURLToPath(new URL("./navbar.page.jsx", import.meta.url)),
};
// The pages import React and the components' dependencies from where the
// components resolve them, so each bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

const themes = ["light", "dark"];
// An empty part of each page, where the pointer rests
const away = { x: 5, y: 5 };
// Each page's window. The Navbar's menu is the mobile one below `xl:`
const viewports = {
  cover: { width: 1100, height: 1800 },
  navbar: { width: 390, height: 844 },
};
// A phone turned on its side, also below `xl:`
const landscape = { width: 844, height: 390 };

let browser;
let decoder;
const html = {};
before(async () => {
  const bundles = await Promise.all(
    Object.entries(pageSources).map(async ([name, source]) => {
      const [bundle, css] = await Promise.all([
        build({
          entryPoints: [source],
          bundle: true,
          write: false,
          format: "iife",
          jsx: "automatic",
          nodePaths: [reactModules],
          define: {
            ...registryDefine,
            "process.env.NODE_ENV": '"production"',
          },
          logLevel: "silent",
        }),
        compile(`${fullCssSources()}\n@source "${source}";`),
      ]);
      const script = bundle.outputFiles[0].text.replaceAll(
        "</script",
        "<\\/script",
      );
      // Transitions and animations off, so each state reads as it ends
      return [
        name,
        `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`,
      ];
    }),
  );
  Object.assign(html, Object.fromEntries(bundles));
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

// Opens `name`'s page in a context of its own, in `theme`, and runs `use` on
// it. `forcedColors` is Playwright's option, "active" for forced colours.
// `viewport` replaces the page's own window.
async function withPage(
  name,
  theme,
  use,
  { forcedColors = "none", viewport = viewports[name] } = {},
) {
  const context = await browser.newContext({
    viewport,
    forcedColors,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("http://cover.test/*", (route) =>
      route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: html[name],
      }),
    );
    // navbar.page.jsx reads its menu from the query
    await page.goto(
      name === "navbar" ? "http://cover.test/?menu=b" : "http://cover.test/",
    );
    await page.waitForSelector(
      name === "navbar" ? "[data-test=toggle]" : "[data-test=single] table",
    );
    await page.evaluate(
      (dark) => document.documentElement.classList.toggle("dark", dark),
      theme === "dark",
    );
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// Presses Tab until `selector` has focus
async function tabTo(page, selector) {
  for (let presses = 0; presses < 300; presses++) {
    if (
      await page.evaluate((s) => !!document.activeElement?.matches(s), selector)
    )
      return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab never reaches ${selector}`);
}

// Presses each of `keys` in turn, then checks `selector` has focus
async function pressTo(page, keys, selector) {
  for (const key of keys) await page.keyboard.press(key);
  await page.waitForFunction(
    (s) => document.activeElement?.matches(s),
    selector,
  );
}

// Moves focus off the page's controls and the pointer away
async function rest(page) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(away.x, away.y);
}

// The middle of `selector`'s box, in the page
const middleOf = (page, selector) =>
  page.$eval(selector, (element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });

// Moves the pointer onto `selector`, in one move, so it crosses nothing on
// the way
async function hover(page, selector) {
  const { x, y } = await middleOf(page, selector);
  await page.mouse.move(x, y, { steps: 1 });
}

// Waits for two frames, so effects and focus moves have run
const frames = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

// Runs in the page: where the focused element draws its ring, and in what
// colour. Outside forced colours, it's the outermost layer of its box-shadow
// that isn't Tailwind's empty, transparent one: `from` and `to` px out from
// the border box, from the layer under it, if any, such as the `fr-gap` band
// of a filled control. Under forced colours, it's the outline: from its
// offset to its offset plus its width. Then, on each side, the pixels across
// it in the middle of the side, clear of the corners.
function readRing() {
  const element = document.activeElement;
  const style = getComputedStyle(element);
  let colour;
  let from;
  let to;
  if (matchMedia("(forced-colors: active)").matches) {
    colour = style.outlineColor;
    from = parseFloat(style.outlineOffset);
    to = from + parseFloat(style.outlineWidth);
    if (style.outlineStyle === "none") to = from;
  } else {
    const layers = style.boxShadow
      .split(/,(?![^(]*\))/)
      .map((layer) => layer.trim())
      .filter(
        (layer) =>
          /^rgba?\([^)]*\) 0px 0px 0px [\d.]+px$/.test(layer) &&
          !layer.startsWith("rgba(0, 0, 0, 0)"),
      )
      .map((layer) => ({
        colour: layer.match(/^rgba?\([^)]*\)/)[0],
        spread: parseFloat(layer.split(" ").at(-1)),
      }))
      .sort((a, b) => a.spread - b.spread);
    const ring = layers.at(-1);
    colour = ring?.colour;
    to = ring?.spread ?? 0;
    from = layers.at(-2)?.spread ?? 0;
  }
  const box = element.getBoundingClientRect();
  const edge = {
    top: Math.round(box.top),
    bottom: Math.round(box.bottom),
    left: Math.round(box.left),
    right: Math.round(box.right),
  };
  const x = Math.floor((box.left + box.right) / 2);
  const y = Math.floor((box.top + box.bottom) / 2);
  const ks = Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
  return {
    colour,
    box: { top: box.top, bottom: box.bottom, left: box.left, right: box.right },
    width: to - from,
    sides: {
      top: ks.map((k) => ({ x, y: edge.top - 1 - k })),
      bottom: ks.map((k) => ({ x, y: edge.bottom + k })),
      left: ks.map((k) => ({ x: edge.left - 1 - k, y })),
      right: ks.map((k) => ({ x: edge.right + k, y })),
    },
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

// `colour`, an rgb() or rgba() string, laid over the opaque pixel `under`.
// An rgb() colour has no alpha, so it covers the pixel.
function over(colour, under) {
  const [r, g, b, a = 1] = colour.match(/[\d.]+/g).map(Number);
  return [r, g, b].map((channel, i) =>
    Math.round(channel * a + under[i] * (1 - a)),
  );
}

const distance = (a, b) => Math.max(...a.map((c, i) => Math.abs(c - b[i])));

// Runs in the page: hides the focused element's ring and outline, or shows
// them again, with an inline style React doesn't manage. Focus stays.
function hideRing(hidden) {
  const { style } = document.activeElement;
  for (const property of ["box-shadow", "outline-style"])
    if (hidden) style.setProperty(property, "none", "important");
    else style.removeProperty(property);
}

// Runs in the page: hides the focused element's text, or shows it again, with
// an inline style. A glyph that ends at a fractional edge can antialias into
// the ring's first pixel, as a Link's text does with subpixel antialiasing in
// CI, and the test checks what neighbours paint over the ring, not the
// element's own content.
function hideText(hidden) {
  const { style } = document.activeElement;
  for (const property of ["color", "-webkit-text-fill-color"])
    if (hidden) style.setProperty(property, "transparent", "important");
    else style.removeProperty(property);
}

// Which sides of the focused element's ring, or outline, show whole: every
// pixel across it in the middle of the side is its colour laid over the
// pixel there without it, within 8 in each channel. A neighbour painted
// over it, or a layer at half opacity over it, leaves a side out. A side
// left out is followed by its first wrong pixel and the element's edge on
// that side, so a failure says what was painted there. The element's text is
// hidden while the pixels are read.
async function shownSides(page) {
  const { colour, box, width, sides } = await page.evaluate(readRing);
  if (!colour || width <= 0) return "no ring";
  const names = Object.keys(sides);
  const points = names.flatMap((side) => sides[side]);
  await page.evaluate(hideText, true);
  const shown = await sample(page, points);
  await page.evaluate(hideRing, true);
  const under = await sample(page, points);
  await page.evaluate(hideRing, false);
  await page.evaluate(hideText, false);
  const wrong = names.map((side, i) => {
    const j = points
      .slice(i * width, (i + 1) * width)
      .findIndex(
        (_, k) =>
          distance(shown[i * width + k], over(colour, under[i * width + k])) >
          8,
      );
    if (j === -1) return null;
    const at = i * width + j;
    return `${side} at ${points[at].x},${points[at].y} (edge ${box[side]}): ${shown[at]}, not ${over(colour, under[at])} over ${under[at]}`;
  });
  const missing = wrong.filter(Boolean);
  return [
    names.filter((_, i) => !wrong[i]).join(" "),
    ...(missing.length ? [`; missing ${missing.join("; ")}`] : []),
  ].join("");
}

const allSides = "top bottom left right";

const day = (calendar, date) =>
  `[data-test=${calendar}] td[data-day="${date}"] > button`;
// The button in `calendar`'s month or year view at `row` and `column`,
// counted from 1
const monthOrYear = (calendar, row, column) =>
  `[data-test=${calendar}] [role=grid] tr:nth-child(${row}) > td:nth-child(${column}) > button`;

// Opens `calendar`'s month or year view with a click on its caption's
// button, `name`, then takes focus off it. Enter on the caption's button
// leaves focus nowhere.
async function openView(page, calendar, name) {
  await page
    .locator(`[data-test=${calendar}]`)
    .getByRole("button", { name, exact: true })
    .click();
  await page.waitForSelector(
    `[data-test=${calendar}] [role=grid] button[data-selected=true]`,
  );
  await rest(page);
}

// The button for year `y` in the `years` Calendar's year view, which runs
// from 1900 in rows of three
const yearsButton = (y) =>
  monthOrYear("years", Math.floor((y - 1900) / 3) + 1, ((y - 1900) % 3) + 1);
const yearView = { calendar: "years", button: "2026" };

// Runs in the page: how far the focused year's scroll box has scrolled
const scrolled = () =>
  document.activeElement.closest(".overflow-y-auto").scrollTop;

// Presses `key` until the focused year's scroll box scrolls, then checks the
// year focused last is in `column` of its row, counted from 1
async function pressUntilScrolled(page, key, column) {
  const start = await page.evaluate(scrolled);
  for (let presses = 0; presses < 30; presses++) {
    await page.keyboard.press(key);
    if ((await page.evaluate(scrolled)) !== start) {
      const at = await page.evaluate(
        () => document.activeElement.parentElement.cellIndex + 1,
      );
      if (at !== column)
        throw new Error(`${key} scrolled to a year in column ${at}`);
      return;
    }
  }
  throw new Error(`${key} never scrolls the year view`);
}

// The Link to `#<column>-a`, in the first row of the DataTable `table`
const link = (table, column) =>
  `[data-test=${table}] tbody a[href="#${column}-a"]`;

/**
 * Each case on focus-ring-cover.page.jsx:
 * - `name`: what the test calls it
 * - `focus`: the element that takes focus
 * - `from`: the element Tab reaches first, if not `focus`
 * - `start`: the element focused by script first, in place of `from`, where
 *   the keys would scroll a Calendar's year view on their way
 * - `keys`: the keys pressed there to move focus to `focus`
 * - `scroll`: in place of `keys`, the `key` pressed until the year view
 *   scrolls, and the `column` the year it scrolls to is in. `focus` is then
 *   any year: which one depends on the layout.
 * - `view`: the Calendar's caption button that opens its month or year view
 * - `hover`: the neighbour the pointer rests on, if any
 */
const pageCases = [
  {
    name: "Calendar, the day left of the selected day",
    focus: day("single", "2026-10-13"),
    from: day("single", "2026-10-14"),
    keys: ["ArrowLeft"],
  },
  {
    name: "Calendar, the day above the selected day",
    focus: day("single", "2026-10-07"),
    from: day("single", "2026-10-14"),
    keys: ["ArrowUp"],
  },
  {
    name: "Calendar, the selected day",
    focus: day("single", "2026-10-14"),
  },
  {
    name: "Calendar, a day with the pointer on the day to its right",
    focus: day("single", "2026-10-15"),
    from: day("single", "2026-10-14"),
    keys: ["ArrowRight"],
    hover: day("single", "2026-10-16"),
  },
  {
    name: "Calendar, a day with the pointer on the day below it",
    focus: day("single", "2026-10-15"),
    from: day("single", "2026-10-14"),
    keys: ["ArrowRight"],
    hover: day("single", "2026-10-22"),
  },
  {
    name: "Calendar, a range's start",
    focus: day("range", "2026-10-06"),
  },
  {
    name: "Calendar, a day in a range, with range days to its right and below",
    focus: day("range", "2026-10-08"),
    from: day("range", "2026-10-06"),
    keys: ["ArrowRight", "ArrowRight"],
  },
  {
    name: "Calendar, the day just before a range's start",
    focus: day("range", "2026-10-05"),
    from: day("range", "2026-10-06"),
    keys: ["ArrowLeft"],
  },
  {
    name: "Calendar, a range's end",
    focus: day("range", "2026-10-20"),
    from: day("range", "2026-10-06"),
    keys: ["ArrowDown", "ArrowDown"],
  },
  {
    name: "Calendar, the day left of a range's end",
    focus: day("range", "2026-10-19"),
    from: day("range", "2026-10-06"),
    keys: ["ArrowDown", "ArrowDown", "ArrowLeft"],
  },
  {
    name: "Calendar, a day above an outside day in the range",
    focus: day("outside", "2026-11-25"),
    from: day("outside", "2026-11-24"),
    keys: ["ArrowRight"],
  },
  {
    name: "Calendar's month view, the month above the selected month",
    // July, above October in the first column. October, the filled
    // month, is the grid's one tab stop.
    focus: monthOrYear("month", 3, 1),
    from: monthOrYear("month", 4, 1),
    keys: ["ArrowUp"],
    view: { calendar: "month", button: "October" },
  },
  {
    name: "Calendar's year view, the year left of the selected year",
    // 2026, in the middle of the second row, from 2022, left of 2027, the
    // filled year and the grid's one tab stop
    focus: monthOrYear("year", 2, 2),
    from: monthOrYear("year", 2, 3),
    keys: ["ArrowLeft"],
    view: { calendar: "year", button: "2027" },
  },
  {
    name: "Calendar's year view, the selected year, in the first column",
    focus: yearsButton(2026),
    start: yearsButton(2025),
    keys: ["ArrowRight"],
    view: yearView,
  },
  {
    name: "Calendar's year view, a year in the first column",
    focus: yearsButton(2029),
    start: yearsButton(2028),
    keys: ["ArrowRight"],
    view: yearView,
  },
  {
    name: "Calendar's year view, a year in the third column",
    focus: yearsButton(2028),
    start: yearsButton(2027),
    keys: ["ArrowRight"],
    view: yearView,
  },
  {
    name: "Calendar's year view, the year ArrowLeft scrolls to the top, in the third column",
    focus: "[data-test=years] [role=grid] button",
    start: yearsButton(2026),
    view: yearView,
    scroll: { key: "ArrowLeft", column: 3 },
  },
  {
    name: "Calendar's year view, the year ArrowRight scrolls to the bottom, in the first column",
    focus: "[data-test=years] [role=grid] button",
    start: yearsButton(2026),
    view: yearView,
    scroll: { key: "ArrowRight", column: 1 },
  },
  {
    name: "Input, a Button passed as a prepended InputAddon asChild",
    focus: "[data-test=input-prepend]",
  },
  {
    name: "Input, a Button passed as an appended InputAddon asChild",
    focus: "[data-test=input-append]",
  },
  {
    name: "DataTable, a Link at the start of the first column, with the docs' inset",
    focus: link("table", "name"),
  },
  {
    name: "DataTable, a Link at the start of a collapsed widenable column, with the docs' inset",
    focus: link("table", "unit"),
  },
  {
    name: "DataTable, a Link at the start of the column after a left-pinned column, with the docs' inset",
    focus: link("pinned", "name"),
  },
];

// Gives a case on focus-ring-cover.page.jsx keyboard focus, and rests the
// pointer where it says
async function focusCase(
  page,
  { focus, from, start, keys = [], scroll, view, hover: on },
) {
  if (view) await openView(page, view.calendar, view.button);
  await rest(page);
  if (start) await page.focus(start);
  else await tabTo(page, from ?? focus);
  if (scroll) await pressUntilScrolled(page, scroll.key, scroll.column);
  else await pressTo(page, keys, focus);
  if (on) await hover(page, on);
  await frames(page);
}

// The Navbar's mobile menu, `b` on navbar.page.jsx: Menu A, the dropdown
// with Sub C and Sub D, then Menu B. Its items are in the portalled list
// (#214).
const list = "[data-radix-popper-content-wrapper] > * ul";
const navItem = (name) => `${list} a[href="#${name.replace(" ", "-")}"]`;
// The dropdown's trigger, the list's only button
const trigger = `${list} button[aria-expanded]`;

// Opens the mobile menu from the keyboard, then Tabs to the dropdown's
// trigger
async function openMenuToTrigger(page) {
  await page.focus("[data-test=before]");
  await tabTo(page, "[data-test=toggle]");
  await page.keyboard.press("Enter");
  await page.waitForSelector(list);
  await tabTo(page, trigger);
}

// Opens the mobile menu, then the dropdown with Enter on its trigger
async function openMenuAndDropdown(page) {
  await openMenuToTrigger(page);
  await page.keyboard.press("Enter");
  await page.waitForSelector(navItem("Sub D"));
  await frames(page);
}

/**
 * Each case in the Navbar's mobile menu:
 * - `name`: what the test calls it
 * - `reach`: moves keyboard focus to `focus` and rests the pointer
 * - `viewport`: the window, if not the page's own
 */
const navbarCases = [
  ...[
    ["", undefined],
    [", on a phone on its side", landscape],
  ].map(([where, viewport]) => ({
    name: `Navbar mobile menu, an open dropdown's first sub-item${where}`,
    focus: navItem("Sub C"),
    viewport,
    async reach(page) {
      await openMenuAndDropdown(page);
      await pressTo(page, ["Tab"], navItem("Sub C"));
    },
  })),
  {
    name: "Navbar mobile menu, the item above an open dropdown's trigger, reached by Shift+Tab",
    focus: navItem("Menu A"),
    async reach(page) {
      await openMenuAndDropdown(page);
      await pressTo(page, ["Shift+Tab"], navItem("Menu A"));
    },
  },
  {
    name: "Navbar mobile menu, the item above an open dropdown's trigger, with the trigger hovered",
    focus: navItem("Menu A"),
    async reach(page) {
      await openMenuAndDropdown(page);
      await pressTo(page, ["Shift+Tab"], navItem("Menu A"));
      await hover(page, trigger);
    },
  },
  {
    name: "Navbar mobile menu, the item below an open dropdown, with its last sub-item hovered",
    focus: navItem("Menu B"),
    async reach(page) {
      await openMenuAndDropdown(page);
      await pressTo(page, ["Tab", "Tab", "Tab"], navItem("Menu B"));
      await hover(page, navItem("Sub D"));
    },
  },
  {
    name: "Navbar mobile menu, the dropdown's trigger, with the item below it hovered",
    focus: trigger,
    async reach(page) {
      await openMenuToTrigger(page);
      await hover(page, navItem("Menu B"));
    },
  },
];

// Reads the shown sides of each case, in each theme, under `forcedColors`.
// Each case has a page of its own: the Calendar's grid keeps the day focused
// last as its Tab stop, and the Navbar's menu starts closed.
async function readCases(forcedColors) {
  const actual = {};
  const expected = {};
  const cases = [
    ...pageCases.map((control) => ({
      ...control,
      page: "cover",
      reach: (page) => focusCase(page, control),
    })),
    ...navbarCases.map((control) => ({ ...control, page: "navbar" })),
  ];
  for (const theme of themes)
    for (const control of cases)
      await withPage(
        control.page,
        theme,
        async (page) => {
          await control.reach(page);
          await page.waitForFunction(
            (s) => document.activeElement?.matches(s),
            control.focus,
          );
          await frames(page);
          const key = `${control.name} (${theme})`;
          actual[key] = await shownSides(page);
          expected[key] = allSides;
        },
        { forcedColors, viewport: control.viewport },
      );
  return { actual, expected };
}

test("a focused control's ring shows on all four sides, whatever its neighbours' state, in both themes", async () => {
  const { actual, expected } = await readCases("none");
  assertEntries(actual, expected);
});

test("under forced colours, a focused control's outline shows on all four sides, whatever its neighbours' state, in both themes", async () => {
  const { actual, expected } = await readCases("active");
  assertEntries(actual, expected);
});

// Runs in the page: the element on top at the middle of `selector`'s box
function topmost(selector) {
  const { x, y, width, height } = document
    .querySelector(selector)
    .getBoundingClientRect();
  const element = document.elementFromPoint(x + width / 2, y + height / 2);
  return element?.dataset.test ?? element?.tagName.toLowerCase();
}

test("the lift stays inside the component: an overlay at z-index 5 stays above a focused day and a focused addon", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage("cover", theme, async (page) => {
      // The overlay covers the selected day's week
      const selected = day("overlaid-calendar", "2026-10-14");
      await page.$eval(selected, (button) => {
        const overlay = document.querySelector("[data-test=calendar-overlay]");
        const parent = overlay.parentElement.getBoundingClientRect();
        const { top, height } = button.getBoundingClientRect();
        overlay.style.top = `${top - parent.top - 6}px`;
        overlay.style.height = `${height + 12}px`;
      });
      for (const [name, focus, overlay] of [
        ["an inline Calendar's day", selected, "calendar-overlay"],
        [
          "a prepended InputAddon",
          "[data-test=overlaid-input-prepend]",
          "input-overlay",
        ],
        [
          "an appended InputAddon",
          "[data-test=overlaid-input-append]",
          "input-overlay",
        ],
      ]) {
        await rest(page);
        await tabTo(page, focus);
        const key = `${name} (${theme})`;
        actual[key] = await page.evaluate(topmost, focus);
        expected[key] = overlay;
      }
    });
  assertEntries(actual, expected);
});
