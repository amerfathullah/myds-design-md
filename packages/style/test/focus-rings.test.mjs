// Keyboard focus shows MYDS's focus ring: a 3px ring in `fr-primary`, drawn
// as a box-shadow, or `fr-danger` on an invalid InputOTP, in both themes. A
// filled control, such as a checked Switch, draws a 2px ring outside a 2px
// `fr-gap` band instead (#264); focus-ring-fill.test.mjs checks those. These
// controls draw it on `:focus-visible`, so a mouse click shows none:
// the Link family (Link, SiteLink, NavbarMenuItem and NavbarLogo, with and
// without `asChild`), BreadcrumbLink, the Accordion, the NavbarMenuDropdown
// trigger, TooltipTrigger, TableCell, Radio, DataTable's radio column, the
// Tabs panel, the toast card, its close button and its viewport, and the
// Switch (#265). SearchBar and the active InputOTP slot ring on a click too,
// since they follow the input's focus. Some controls draw the ring on another
// element, where it isn't clipped: the Accordion item for its trigger,
// SearchBar's input container, the active InputOTP slot, the radio wrapper in
// DataTable, and the Switch's track for its visually hidden checkbox, which
// one Tab from the control before it reaches. TableCell's ring and the toast
// viewport's are inset. The pixels around each ring show it on all four
// sides. A TooltipTrigger with `asChild` leaves its child's own ring alone.
// A SiteLink in a SiteLinkGroup is only as wide as its text, up to its
// column, so its ring and click area hug a short title (#309).
//
// Under forced colours, where box-shadows don't render, an outline shows
// focus instead: each control draws none at rest and one on keyboard focus,
// so focus shows as a change (#159). That covers controls the ring checks
// leave out as well: Button, Input, Checkbox, TabsTrigger, SelectTrigger and
// the CookieBanner's close cross, whose rings focus-ring-pointer.test.mjs
// checks (Input's on any focus, the rest's on keyboard focus only), and
// SelectItem and DropdownItem in an open list and PopoverContent with nothing
// tabbable in it, which draw no ring.
// Outside forced colours, those draw no outline at rest, on keyboard focus or
// on mouse focus: no browser `auto` outline either.
//
// The page is focus-rings.page.jsx: the React components themselves, bundled
// with esbuild, on the stylesheet the Tailwind import compiles for full.css's
// sources.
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
  new URL("./focus-rings.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// Wide enough for the Navbar's desktop menu (`xl:`), and tall enough that
// nothing scrolls
const viewport = { width: 1400, height: 1500 };
// An empty part of the page, where the pointer rests
const away = { x: 1000, y: 700 };

// The NavbarMenuDropdown's trigger, and the elements that draw a ring or
// outline for a focused element inside them
const dropdownTrigger = "header button[aria-expanded]";
const accordionItem = (test) => `div:has(> h3 > [data-test=${test}])`;
const otpSlot = (test) =>
  `[data-input-otp-container]:has(input[data-test=${test}]) > :first-child`;
const radioWrapper = (row) =>
  `[data-test=data-table] tbody tr:nth-child(${row}) div:has(> input[type=radio])`;
const tableCell = (row, column) => `[data-cell="${row}-${column}"]`;
// The DataTable's body cell in row `row` and column `column`, both counted
// from 1
const dataTableCell = (row, column) =>
  `[data-test=data-table] tbody tr:nth-child(${row}) > td:nth-child(${column})`;

/**
 * Each control, in the page's tab order:
 * - `focus`: the element that takes focus
 * - `ring`: the element that draws the ring, if not the focused one
 * - `outline`: the element that draws the forced-colours outline, if not the
 *   focused one
 * - `colour`: the ring's token; `width`: its width; `inset`: drawn inside
 * - `reach`: how keyboard focus reaches it: `tab` (the default) presses Tab;
 *   `menu` Tabs to the NavbarMenuDropdown's trigger, presses Enter to open
 *   it, then Tabs on; `F8` presses the toast viewport's hotkey; `script`
 *   presses a key, then calls `focus()`, as on a TableCell, which is
 *   `tabIndex={-1}`
 * - `from`: the control before it in the tab order, if keyboard focus starts
 *   there and must reach it in one Tab
 * - `click`: whether a mouse click shows the ring too
 * - `pointer`: the element the mouse presses, if not the focused one
 * - `press`: where the mouse presses it, from its top-left, if not its middle
 * - `release`: whether the mouse releases the button where it pressed, as a
 *   label moves focus to its control only on a full click
 * - `pixels`: whether the pixels around the ring are checked for clipping
 */
const controls = [
  { name: "NavbarLogo", focus: 'a[href="#logo"]', pixels: true },
  { name: "NavbarMenuItem", focus: 'a[href="#nav-item"]', pixels: true },
  { name: "NavbarMenuItem asChild", focus: 'a[href="#nav-item-as-child"]' },
  { name: "NavbarMenuDropdown's trigger", focus: dropdownTrigger },
  {
    name: "NavbarMenuItem in a NavbarMenuDropdown",
    focus: 'a[href="#nav-dropdown-item"]',
    reach: "menu",
    pixels: true,
  },
  { name: "Link", focus: "[data-test=link]" },
  { name: "Link, wrapping", focus: "[data-test=link-wrap]", pixels: true },
  { name: "SiteLink", focus: "[data-test=site-link]" },
  { name: "SiteLink asChild", focus: "[data-test=site-link-as-child]" },
  { name: "BreadcrumbLink", focus: "[data-test=crumb]", pixels: true },
  {
    name: "BreadcrumbLink, truncated",
    focus: "[data-test=crumb-long]",
    pixels: true,
  },
  {
    name: "Accordion, closed",
    focus: "[data-test=accordion-closed]",
    ring: accordionItem("accordion-closed"),
    outline: accordionItem("accordion-closed"),
    pixels: true,
  },
  {
    name: "Accordion, open",
    focus: "[data-test=accordion-open]",
    ring: accordionItem("accordion-open"),
    outline: accordionItem("accordion-open"),
    pixels: true,
  },
  { name: "TooltipTrigger", focus: "[data-test=tooltip]" },
  {
    // The child's own 2px ring, which TooltipTrigger doesn't override
    name: "TooltipTrigger asChild",
    focus: "[data-test=tooltip-as-child]",
    width: 2,
  },
  { name: "TabsContent", focus: "[data-test=tabs-panel]" },
  { name: "Radio, small", focus: "[data-test=radio-small]" },
  { name: "Radio, medium", focus: "[data-test=radio-medium]" },
  { name: "Radio, large", focus: "[data-test=radio-large]" },
  {
    name: "Switch",
    focus: "#switch",
    from: "[data-test=radio-large]",
    ring: "#switch + span",
    outline: "#switch + span",
    pointer: "#switch + span",
    release: true,
    pixels: true,
  },
  {
    name: "SearchBar",
    focus: "[data-test=search-bar] input",
    ring: "[data-test=search-bar]",
    click: true,
  },
  {
    name: "InputOTP",
    focus: "input[data-test=otp]",
    ring: otpSlot("otp"),
    outline: otpSlot("otp"),
    click: true,
  },
  {
    name: "InputOTP, invalid",
    focus: "input[data-test=otp-invalid]",
    ring: otpSlot("otp-invalid"),
    outline: otpSlot("otp-invalid"),
    colour: "fr-danger",
    click: true,
  },
  {
    name: "TableTooltip's trigger",
    focus: "[data-test=table] button[aria-label=Tooltip]",
  },
  {
    name: "DataTable's radio column",
    focus: `${radioWrapper(1)} > input`,
    ring: radioWrapper(1),
    pixels: true,
  },
  { name: "the toast card", focus: "[data-test=toast]" },
  { name: "the toast's close button", focus: "[data-test=toast-close]" },
  {
    name: "the toast viewport",
    focus: "[data-test=toast-viewport]",
    reach: "F8",
    inset: true,
    pixels: true,
    // Its padding, clear of the toasts
    press: { x: 6, y: 6 },
  },
  ...[
    ["first row", 0, 1],
    ["first column", 1, 0],
    ["interior", 1, 1],
    ["last column", 1, 2],
    ["last row", 2, 1],
  ].flatMap(([where, row, column]) => [
    {
      name: `TableCell, ${where}`,
      focus: tableCell(row, column),
      reach: "script",
      inset: true,
      pixels: true,
    },
    {
      name: `TableCell in DataTable, ${where}`,
      // DataTable's columns are radio, name, role and unit, so its first,
      // interior and last columns here are radio, role and unit
      focus: dataTableCell(row + 1, [1, 3, 4][column]),
      reach: "script",
      inset: true,
      pixels: true,
    },
  ]),
];

// The triggers of the page's Dropdown, Popover and Select, whose lists and
// panel open in layers above the page. `dropdownTrigger` is the Navbar's.
const layerTriggers = {
  dropdown: "[data-test=dropdown-trigger]",
  popover: "[data-test=popover-trigger]",
  select: "[data-test=select-trigger]",
};

/**
 * The controls only the outline tests check, in the page's order, as
 * `controls` describes them. focus-ring-pointer.test.mjs checks the rings of
 * most, and the list items and PopoverContent draw no ring. Besides:
 * - `reach`: `list` opens the list `trigger` opens from the keyboard, unless
 *   it's open, then presses ArrowDown, which moves focus on from the item the
 *   list opens on to this one; `popover` closes the Popover if it's open,
 *   then opens it from `trigger` with the keyboard, which focuses its panel
 * - `trigger`: the button that opens the list or Popover the control is in
 * - `mouse`: how the mouse focuses it: by default a press on it, released
 *   away from it, so it clicks nothing; `hover` moves the pointer onto it, as
 *   Radix focuses the list item under the pointer; `pick` presses it to open
 *   its list, then clicks the option that has focus there, which closes the
 *   list and returns focus to the trigger
 */
const outlineControls = [
  { name: "TabsTrigger", focus: "[data-test=tabs-trigger]" },
  { name: "Button, primary-fill", focus: "[data-test=button-primary]" },
  { name: "Button, default-outline", focus: "[data-test=button-outline]" },
  { name: "Checkbox", focus: "[data-test=checkbox]" },
  { name: "Input", focus: "[data-test=input]" },
  {
    name: "DropdownItem",
    focus: "[data-test=dropdown-item]",
    reach: "list",
    trigger: layerTriggers.dropdown,
    mouse: "hover",
  },
  {
    name: "PopoverContent",
    focus: "[data-test=popover]",
    reach: "popover",
    trigger: layerTriggers.popover,
  },
  { name: "SelectTrigger", focus: layerTriggers.select, mouse: "pick" },
  {
    // A middle option: the list's viewport clips the outline's top edge on
    // the first option and its bottom edge on the last
    name: "SelectItem",
    focus: "[data-test=select-item]",
    reach: "list",
    trigger: layerTriggers.select,
    mouse: "hover",
  },
  {
    name: "CookieBanner's close cross",
    focus: "[data-test=cookie-banner] > button",
  },
];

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

// Opens the page in a context of its own, in `theme`, and runs `use` on it,
// in a window `size` big
async function withPage(
  theme,
  use,
  { forcedColors = "none", size = viewport } = {},
) {
  const context = await browser.newContext({ viewport: size, forcedColors });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setContent(html);
    // Until the toast shows, and the CookieBanner, which mounts after an
    // effect, is open
    await page.waitForSelector("[data-test=toast]");
    await page.waitForSelector("[data-test=cookie-banner][data-state=open]");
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

// Tabs to `trigger` and presses Enter, which opens its list or Popover, then
// waits for focus to move into what it opened
async function openByKeyboard(page, trigger) {
  await tabTo(page, trigger);
  await page.keyboard.press("Enter");
  await page.waitForFunction((trigger) => {
    const id = document.querySelector(trigger).getAttribute("aria-controls");
    return !!document.getElementById(id)?.contains(document.activeElement);
  }, trigger);
}

// Closes the open Dropdown list, Popover or Select list, if any, with Escape.
// Escape closes only the topmost layer, so it leaves the toast below, which
// a stray Escape would close.
async function closeLayer(page) {
  for (const trigger of Object.values(layerTriggers))
    if ((await page.getAttribute(trigger, "aria-expanded")) === "true") {
      await page.keyboard.press("Escape");
      await page.waitForSelector(`${trigger}[aria-expanded=false]`);
    }
}

// Gives a control keyboard focus, as its `reach`, `from` and `trigger` say
async function focusByKeyboard(page, { focus, reach = "tab", from, trigger }) {
  if (reach === "menu") {
    await tabTo(page, dropdownTrigger);
    if ((await page.getAttribute(dropdownTrigger, "aria-expanded")) !== "true")
      await page.keyboard.press("Enter");
    await tabTo(page, focus);
  } else if (reach === "list") {
    if ((await page.getAttribute(trigger, "aria-expanded")) !== "true")
      await openByKeyboard(page, trigger);
    // The item follows the one the list opens on. Radix moves focus on a
    // timer after the key, so a second press before it lands would move on
    // past the item.
    await page.keyboard.press("ArrowDown");
    await page.waitForFunction(
      (s) => document.activeElement?.matches(s),
      focus,
    );
  } else if (reach === "popover") {
    await closeLayer(page);
    await openByKeyboard(page, trigger);
  } else if (reach === "F8") {
    await page.keyboard.press("F8");
  } else if (reach === "script") {
    await page.keyboard.press("Shift");
    await page.focus(focus);
  } else if (from) {
    await page.focus(from);
    await page.keyboard.press("Tab");
  } else await tabTo(page, focus);
}

// Moves focus off the page's controls, and closes the NavbarMenuDropdown and
// any open list or Popover
async function reset(page) {
  await closeLayer(page);
  if ((await page.getAttribute(dropdownTrigger, "aria-expanded")) === "true") {
    await page.focus(dropdownTrigger);
    await page.keyboard.press("Enter");
    await page.waitForSelector(`${dropdownTrigger}[aria-expanded=false]`);
  }
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(away.x, away.y);
}

// Puts a control at rest: nothing focused and the pointer away, with the
// NavbarMenuDropdown open for the items inside it, which exist only while
// it's open. A Dropdown or Select item rests in its list, opened by
// keyboard, while the item the list opens on has focus. PopoverContent
// rests open, with nothing focused.
async function rest(page, { reach, trigger } = {}) {
  await reset(page);
  if (reach === "menu") {
    await tabTo(page, dropdownTrigger);
    await page.keyboard.press("Enter");
    await page.evaluate(() => document.activeElement?.blur());
  } else if (reach === "list") {
    await openByKeyboard(page, trigger);
  } else if (reach === "popover") {
    await openByKeyboard(page, trigger);
    await page.evaluate(() => document.activeElement?.blur());
  }
}

// The middle of `selector`'s first box, in the page
const middleOf = (page, selector) =>
  page.$eval(selector, (element) => {
    const { x, y, width, height } = element.getClientRects()[0];
    return { x: x + width / 2, y: y + height / 2 };
  });

// Runs in the page: whether `focus` has focus, its outline style, and the
// ring layers in `ring`'s box-shadow: spread-only layers that aren't
// Tailwind's empty, transparent ones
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
  const { outlineStyle, outlineWidth } = getComputedStyle(focused);
  return {
    focused: document.activeElement === focused,
    // An outline 0px wide draws nothing, like InputOTP's own on its input
    outline: parseFloat(outlineWidth) === 0 ? "none" : outlineStyle,
    ring: layers,
  };
}

// The ring a control shows on keyboard focus, in `theme`
function ringOf(control, theme) {
  const { colour = "fr-primary", width = 3, inset = false } = control;
  return `${colours[theme][colour]} 0px 0px 0px ${width}px${inset ? " inset" : ""}`;
}

const themes = ["light", "dark"];

test("each control shows its focus ring on keyboard focus, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      for (const control of controls) {
        const key = `${control.name} (${theme})`;
        await rest(page, control);
        await focusByKeyboard(page, control);
        actual[key] = await page.evaluate(readFocus, {
          focus: control.focus,
          ring: control.ring ?? control.focus,
        });
        expected[key] = {
          focused: true,
          outline: "none",
          ring: [ringOf(control, theme)],
        };
      }
    });
  assertEntries(actual, expected);
});

test("a mouse click shows no ring, except on SearchBar and InputOTP", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      for (const control of controls) {
        const key = `${control.name} (${theme})`;
        await rest(page, control);
        // Press the button on the middle of the control, or of a wrapped
        // link's first line. Focus moves on the press, and releasing it
        // elsewhere follows no link and toggles nothing. A control focused
        // through its label, such as the Switch, takes focus on the click,
        // so the button is released there, which toggles it.
        const { inMenu, ...box } = await page.$eval(
          control.pointer ?? control.focus,
          (element) => {
            const { x, y, width, height } = element.getClientRects()[0];
            return {
              x,
              y,
              width,
              height,
              inMenu: !!element.closest("header nav"),
            };
          },
        );
        const { x, y } = control.press ?? {
          x: box.width / 2,
          y: box.height / 2,
        };
        const at = { x: box.x + x, y: box.y + y };
        await page.mouse.move(at.x, at.y);
        await page.mouse.down();
        if (control.release) await page.mouse.up();
        actual[key] = await page.evaluate(readFocus, {
          focus: control.focus,
          ring: control.ring ?? control.focus,
        });
        await page.mouse.move(away.x, away.y);
        if (!control.release) await page.mouse.up();
        // The pointer leaving the Navbar menu's trigger or dropdown starts
        // Radix's 150ms timer to close the dropdown. Let it run out, or it
        // closes the dropdown that the next control opens by keyboard.
        if (inMenu) await page.waitForTimeout(200);
        expected[key] = {
          focused: true,
          outline: "none",
          ring: control.click ? [ringOf(control, theme)] : [],
        };
      }
    });
  assertEntries(actual, expected);
});

// Runs in the page: a point on each side of each box `selector` draws its
// ring around, mid-way along the side and clear of the corners. Each is the
// pixel at the middle of the ring's 3px band, 1.5px out from the border box
// for an outer ring, or in from the padding box for an inset one. Chromium
// snaps a box at a fractional position to whole pixels, moving its edges by
// up to half a pixel, so a pixel 1 to 2px from the box's own edge can be the
// band's outermost row, which a round box's ring only partly covers. The
// middle pixel is covered wherever the box snaps. An inset ring's points on
// the left and right sides are 4px down, clear of the ring's top edge and of
// text that starts at the left edge. A wrapped inline element has a box for
// each line.
function edgePoints({ selector, inset }) {
  const element = document.querySelector(selector);
  const style = getComputedStyle(element);
  const border = (side) => parseFloat(style[`border${side}Width`]);
  const boxes = inset
    ? [element.getBoundingClientRect()].map((r) => ({
        left: r.left + border("Left"),
        top: r.top + border("Top"),
        right: r.right - border("Right"),
        bottom: r.bottom - border("Bottom"),
      }))
    : [...element.getClientRects()];
  return boxes.map(({ left, top, right, bottom }) => {
    const x = Math.floor((left + right) / 2);
    const y = Math.floor((top + bottom) / 2);
    // From the box's edge to the middle of the 3px band: in for an inset
    // ring, out for an outer one
    const toMiddle = inset ? 1.5 : -1.5;
    const sideY = inset ? Math.ceil(top) + 4 : y;
    return {
      top: { x, y: Math.floor(top + toMiddle) },
      bottom: { x, y: Math.floor(bottom - toMiddle) },
      left: { x: Math.floor(left + toMiddle), y: sideY },
      right: { x: Math.floor(right - toMiddle), y: sideY },
    };
  });
}

// The colour of each point on the page, as [r, g, b, a] from 0 to 255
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
        ...context.getImageData(x, y, 1, 1).data,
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

test("each ring shows on all four sides, unclipped", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      for (const control of controls.filter(({ pixels }) => pixels)) {
        const selector = control.ring ?? control.focus;
        await rest(page, control);
        const boxes = await page.evaluate(edgePoints, {
          selector,
          inset: control.inset,
        });
        const points = boxes.flatMap((sides) => Object.values(sides));
        const resting = await sample(page, points);
        await focusByKeyboard(page, control);
        const focused = await sample(page, points);
        const ring = ringOf(control, theme).split(" 0px")[0];
        boxes.forEach((sides, line) =>
          Object.keys(sides).forEach((side, i) => {
            const at = line * 4 + i;
            const key = `${control.name}${boxes.length > 1 ? `, line ${line + 1}` : ""}, ${side} (${theme})`;
            // Within 8 of the ring over the resting pixel, in each channel.
            // The ring is opaque, so it covers the pixel, changing it by 199
            // or more in at least one channel, and hides the radio wrapper's
            // `shadow-button` below it.
            const want = over(ring, resting[at]);
            const got = focused[at].slice(0, 3);
            actual[key] = got.every((c, j) => Math.abs(c - want[j]) <= 8)
              ? want
              : got;
            expected[key] = want;
          }),
        );
      }
    });
  assertEntries(actual, expected);
});

// Runs in the page: the outline `selector` draws, as "<style> <width>", or
// "none" when it draws none, and a point mid-way along each side of its band,
// which starts `outline-offset` out from the border box, on the first line
// of a wrapped link
function readOutline(selector) {
  const element = document.querySelector(selector);
  const { outlineStyle, outlineWidth, outlineOffset } =
    getComputedStyle(element);
  const width = parseFloat(outlineWidth);
  const { left, top, right, bottom } = element.getClientRects()[0];
  const out = parseFloat(outlineOffset) + width / 2;
  const x = Math.floor((left + right) / 2);
  const y = Math.floor((top + bottom) / 2);
  return {
    outline:
      outlineStyle === "none" || width === 0
        ? "none"
        : `${outlineStyle} ${outlineWidth}`,
    band: {
      top: { x, y: Math.floor(top - out) },
      bottom: { x, y: Math.floor(bottom + out) },
      left: { x: Math.floor(left - out), y },
      right: { x: Math.floor(right + out), y },
    },
  };
}

test("under forced colours, each control draws no outline at rest and a visible outline on keyboard focus", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(
      theme,
      async (page) => {
        for (const control of [...controls, ...outlineControls]) {
          const selector = control.outline ?? control.focus;
          await rest(page, control);
          // No outline at rest, so focus adds one. An outline drawn at rest
          // changes colour on focus, so the pixels below change either way.
          const atRest = await page.evaluate(readOutline, selector);
          await focusByKeyboard(page, control);
          const { outline, band } = await page.evaluate(readOutline, selector);
          // The band's pixels at rest, then focused: a side shows where the
          // outline changes them. The page can hide a side, as a table's
          // scroll wrapper does a cell's outer edge, but one must show.
          const points = Object.values(band);
          await rest(page, control);
          const before = await sample(page, points);
          await focusByKeyboard(page, control);
          const after = await sample(page, points);
          actual[`${control.name} (${theme})`] = {
            atRest: atRest.outline,
            focused: outline,
            visible: points.some((_, i) =>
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

test("outside forced colours, Button, Input, Checkbox, TabsTrigger, SelectTrigger, SelectItem, DropdownItem, PopoverContent and the CookieBanner's close cross draw no outline at rest, on keyboard focus or on mouse focus, in both themes", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      for (const control of outlineControls) {
        // Whether the control has focus, and the outline it draws
        const read = async () => {
          const { focused, outline } = await page.evaluate(readFocus, {
            focus: control.focus,
            ring: control.focus,
          });
          return { focused, outline };
        };
        await rest(page, control);
        const atRest = await read();
        await focusByKeyboard(page, control);
        const keyboard = await read();
        // Then by mouse, as its `mouse` says. A press is released away from
        // the control, so it clicks nothing.
        await rest(page, control);
        const at = await middleOf(page, control.focus);
        await page.mouse.move(at.x, at.y);
        if (control.mouse === "pick") {
          await page.mouse.down();
          await page.mouse.up();
          await page.click("[role=option]:focus");
          // Radix hands focus back to the trigger on a timer once the list
          // closes, which the next read can beat
          await page.waitForFunction(
            (s) => document.activeElement?.matches(s),
            control.focus,
          );
        } else if (!control.mouse) await page.mouse.down();
        const mouse = await read();
        await page.mouse.move(away.x, away.y);
        if (!control.mouse) await page.mouse.up();
        actual[`${control.name} (${theme})`] = { atRest, keyboard, mouse };
        expected[`${control.name} (${theme})`] = {
          atRest: { focused: false, outline: "none" },
          keyboard: { focused: true, outline: "none" },
          mouse: { focused: true, outline: "none" },
        };
      }
    });
  assertEntries(actual, expected);
});

test("a focused link in an open Accordion item's content doesn't ring the item", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      await tabTo(page, "[data-test=accordion-link]");
      actual[theme] = await page.evaluate(readFocus, {
        focus: "[data-test=accordion-link]",
        ring: accordionItem("accordion-open"),
      });
      expected[theme] = { focused: true, outline: "none", ring: [] };
    });
  assertEntries(actual, expected);
});

// A PNG of `selector`'s box and 6px around it, enough for a 3px ring
async function picture(page, selector) {
  const { x, y, width, height } = await page.locator(selector).boundingBox();
  return page.screenshot({
    clip: { x: x - 6, y: y - 6, width: width + 12, height: height + 12 },
  });
}

test("an open Accordion item looks different focused by keyboard and hovered", async () => {
  const item = accordionItem("accordion-open");
  const actual = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      await page.hover("[data-test=accordion-open]");
      const hovered = await picture(page, item);
      await page.mouse.move(away.x, away.y);
      await tabTo(page, "[data-test=accordion-open]");
      actual[theme] = !hovered.equals(await picture(page, item));
    });
  assert.deepEqual(actual, { light: true, dark: true });
});

test("the toast card and its close button look different focused and unfocused", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(theme, async (page) => {
      for (const selector of ["[data-test=toast]", "[data-test=toast-close]"]) {
        await reset(page);
        const unfocused = await picture(page, selector);
        await tabTo(page, selector);
        actual[`${selector} (${theme})`] = !unfocused.equals(
          await picture(page, selector),
        );
        expected[`${selector} (${theme})`] = true;
      }
    });
  assertEntries(actual, expected);
});

test("a BreadcrumbLink longer than its item's maximum width truncates to one line", () =>
  withPage("light", async (page) => {
    // The item shows one line of the link, at the item's maximum width
    const look = await page.$eval("[data-test=crumb-long]", (link) => {
      const { width, height } = link.closest("li").getBoundingClientRect();
      const { lineHeight } = getComputedStyle(link);
      return { lines: Math.round(height / parseFloat(lineHeight)), width };
    });
    assert.deepEqual(look, { lines: 1, width: 200 });
  }));

test("a Navbar menu item's link fills the item, so its ring outlines the item's hover background", () =>
  withPage("light", async (page) => {
    const actual = {};
    const expected = {};
    for (const href of [
      "#nav-item",
      "#nav-item-as-child",
      "#nav-dropdown-item",
    ]) {
      await rest(page, {
        reach: href === "#nav-dropdown-item" ? "menu" : "tab",
      });
      const [link, item] = await page.$eval(`a[href="${href}"]`, (a) =>
        [a, a.closest("li")].map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return {
            box: [x, y, width, height].map(Math.round),
            radius: getComputedStyle(element).borderRadius,
          };
        }),
      );
      actual[href] = link;
      expected[href] = item;
    }
    assertEntries(actual, expected);
  }));

// Runs in the page: the box of each SiteLink in `selectors`, the run of its
// text, its first column's width, how many lines it shows, and whether text
// is cut off below them. A Range around the
// link's contents gives the text's run, or the part of it the link shows.
function measureSiteLinks(selectors) {
  return Object.fromEntries(
    selectors.map((selector) => {
      const link = document.querySelector(selector);
      const box = link.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(link);
      const text = range.getBoundingClientRect();
      const columns = getComputedStyle(link.parentElement).gridTemplateColumns;
      return [
        selector,
        {
          box: {
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
          },
          text: { left: text.left, right: Math.min(text.right, box.right) },
          columnWidth: parseFloat(columns),
          lines: Math.round(
            box.height / parseFloat(getComputedStyle(link).lineHeight),
          ),
          clamped: link.scrollHeight > link.clientHeight,
        },
      ];
    }),
  );
}

// Four columns from `md:` up to `lg:`, as SiteLinkGroup lays them out
const mdSize = { width: 800, height: 1500 };
const shortSiteLinks = [
  "[data-test=site-link]",
  "[data-test=site-link-as-child]",
];
const longSiteLink = "[data-test=site-link-long]";

test("at md:, a short SiteLink is only as wide as its text, and its ring hugs the text", async () => {
  const actual = {};
  const expected = {};
  for (const theme of themes)
    await withPage(
      theme,
      async (page) => {
        const looks = await page.evaluate(measureSiteLinks, shortSiteLinks);
        for (const selector of shortSiteLinks) {
          const { box, text } = looks[selector];
          const key = `${selector} (${theme})`;
          // Right of the text, mid-way down: the middle of the ring's 3px
          // band, and a pixel 3px past the band, at rest and on keyboard
          // focus. Before #309 both were inside the link's box, which the
          // ring went round at its column's edge.
          const y = Math.floor(box.top + box.height / 2);
          const points = [
            { x: Math.floor(text.right + 1.5), y },
            { x: Math.floor(text.right + 6), y },
          ];
          await rest(page);
          const [band, past] = await sample(page, points);
          await tabTo(page, selector);
          const [focusedBand, focusedPast] = await sample(page, points);
          const near = (got, want) =>
            got.slice(0, 3).every((c, i) => Math.abs(c - want[i]) <= 8);
          actual[key] = {
            // To the nearest pixel: the text's run measures to the glyphs'
            // advance, the box to a layout unit
            width: Math.round(box.width) === Math.round(text.right - text.left),
            ring: near(focusedBand, over(colours[theme]["fr-primary"], band)),
            ringEnds: near(focusedPast, past),
          };
          expected[key] = { width: true, ring: true, ringEnds: true };
        }
      },
      { size: mdSize },
    );
  assertEntries(actual, expected);
});

test("at md:, a SiteLink longer than its column fills the column and clamps to one line", () =>
  withPage(
    "light",
    async (page) => {
      const { box, columnWidth, lines, clamped } = (
        await page.evaluate(measureSiteLinks, [longSiteLink])
      )[longSiteLink];
      assert.deepEqual(
        { width: Math.round(box.width), lines, clamped },
        { width: Math.round(columnWidth), lines: 1, clamped: true },
      );
      // The clamp ends the line with an ellipsis. Clamped at two lines and
      // cut to one line's height, the link shows the same first line with
      // no ellipsis, so the two pictures differ only where it's drawn.
      const clip = {
        x: Math.floor(box.left),
        y: Math.floor(box.top),
        width: Math.ceil(box.width),
        height: Math.ceil(box.height),
      };
      const withEllipsis = await page.screenshot({ clip });
      await page.$eval(
        longSiteLink,
        (link, height) => {
          link.style.webkitLineClamp = "2";
          link.style.maxHeight = `${height}px`;
        },
        box.height,
      );
      assert.ok(!withEllipsis.equals(await page.screenshot({ clip })));
    },
    { size: mdSize },
  ));

test("at md:, a click 20px right of a short SiteLink's text doesn't follow it", () =>
  withPage(
    "light",
    async (page) => {
      const looks = await page.evaluate(measureSiteLinks, shortSiteLinks);
      const actual = {};
      const expected = {};
      for (const selector of shortSiteLinks) {
        const { box, text } = looks[selector];
        // Following the link would change the page's hash to its href
        const before = await page.evaluate(() => location.href);
        await page.mouse.click(text.right + 20, box.top + box.height / 2);
        actual[selector] = await page.evaluate(() => location.href);
        expected[selector] = before;
      }
      assertEntries(actual, expected);
    },
    { size: mdSize },
  ));
