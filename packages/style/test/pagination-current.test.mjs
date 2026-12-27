// Pagination's current page shows in normal colours by a 1px `bg-black-700`
// border around its `bg-washed-active` fill, at 3:1 or more in light and dark,
// and by a `txt-black-900` number (#580).
//
// The page is pagination-current.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources, and on full.css. Forced colours are
// forced-colours-pagination.test.mjs's.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./pagination-current.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// The stylesheet a Tailwind consumer compiles from the library's sources, and
// full.css
const stylesheets = {
  "the Tailwind import": () =>
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  "full.css": () => compileFull(`@source "${pageSource}";`),
};
const themes = ["light", "dark"];
const numbers = [1, 2, 3, 4, 5];
const states = ["rest", "hovered", "pressed", "focused"];

let browser;
// What readLibrary reads, and the page's colour, in each theme, under each
// stylesheet
const readings = {};
const pages = {};
// The look at rest of each current page that has classes of the consumer's
const customised = {};
before(async () => {
  const bundle = await build({
    entryPoints: [pageSource],
    bundle: true,
    write: false,
    format: "iife",
    jsx: "automatic",
    nodePaths: [reactModules],
    define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
  });
  const script = bundle.outputFiles[0].text.replaceAll(
    "</script",
    "<\\/script",
  );
  browser = await chromium.launch();
  await Promise.all(
    Object.entries(stylesheets).map(async ([entry, stylesheet]) => {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      // Transitions off, so each state reads as it ends
      await page.setContent(
        `<!doctype html><html><head><style>${await stylesheet()}</style><style>*,::before,::after{transition:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`,
      );
      await page.waitForSelector("nav button");
      for (const theme of themes) {
        const where = `${entry}: ${theme}`;
        await page.evaluate(
          (dark) => document.documentElement.classList.toggle("dark", dark),
          theme === "dark",
        );
        readings[where] = await readLibrary(page);
        customised[where] = {};
        for (const name of ["recoloured", "refilled"])
          customised[where][name] = await lookOf(button(page, name, 2));
        pages[where] = await page.evaluate(
          () => getComputedStyle(document.body).backgroundColor,
        );
      }
      assert.deepEqual(errors, []);
      await page.close();
    }),
  );
});
after(() => browser?.close());

// The button of a page in the list `name`
const button = (page, name, number) =>
  page
    .locator(`[data-list="${name}"]`)
    .getByRole("button", { name: `page ${number}`, exact: true });

// How a page's button looks: its border, such as "1px solid rgb(63, 63, 70)",
// its fill, its number's colour and its size
const lookOf = (control) =>
  control.evaluate((element) => {
    const { borderWidth, borderStyle, borderColor, backgroundColor, color } =
      getComputedStyle(element);
    const { width, height } = element.getBoundingClientRect();
    return {
      border: `${borderWidth} ${borderStyle} ${borderColor}`,
      fill: backgroundColor,
      number: color,
      size: `${width}×${height}`,
    };
  });

// Each page's look in each state, in the AutoPagination on page 2
async function readLibrary(page) {
  const looks = {};
  for (const number of numbers) {
    const control = button(page, "library", number);
    const look = (looks[number] = { rest: await lookOf(control) });
    await control.hover();
    look.hovered = await lookOf(control);
    await page.mouse.down();
    look.pressed = await lookOf(control);
    await page.mouse.up();
    await page.mouse.move(0, 0);
    // By the keyboard, from Previous
    await page
      .locator('[data-list="library"]')
      .getByRole("button", { name: "previous page" })
      .focus();
    for (let i = 0; i < number; i++) await page.keyboard.press("Tab");
    assert.ok(
      await control.evaluate((element) => element.matches(":focus-visible")),
    );
    look.focused = await lookOf(control);
    await page.evaluate(() => document.activeElement.blur());
  }
  return looks;
}

// What `pick` gives for each page's look in each state, by theme and
// stylesheet
const read = (pick) =>
  Object.fromEntries(
    Object.entries(readings).map(([where, looks]) => [
      where,
      Object.fromEntries(
        numbers.map((number) => [
          number,
          Object.fromEntries(
            states.map((state) => [state, pick(looks[number][state])]),
          ),
        ]),
      ),
    ]),
  );
// The same shape, with `current[theme]` on page 2 and `other[theme]` on the
// other pages, in every state
const expected = (current, other) =>
  Object.fromEntries(
    Object.keys(stylesheets).flatMap((entry) =>
      themes.map((theme) => [
        `${entry}: ${theme}`,
        Object.fromEntries(
          numbers.map((number) => [
            number,
            Object.fromEntries(
              states.map((state) => [
                state,
                (number === 2 ? current : other)[theme],
              ]),
            ),
          ]),
        ),
      ]),
    ),
  );

// The [r, g, b] in a computed border or background
const rgbOf = (value) =>
  value
    .match(/rgb\((\d+), (\d+), (\d+)\)/)
    .slice(1)
    .map(Number);

// WCAG 2.x relative luminance of an [r, g, b]
function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
// WCAG 2.x contrast ratio between two colours
function contrast(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (lighter + 0.05) / (darker + 0.05);
}

// Button's own transparent border, which only forced colours paint
const transparent = "1px solid rgba(0, 0, 0, 0)";
// The current page's look, by theme: a `bg-black-700` border, a
// `bg-washed-active` fill and a `txt-black-900` number
const current = {
  light: {
    border: "1px solid rgb(63, 63, 70)",
    fill: "rgb(244, 244, 245)",
    number: "rgb(24, 24, 27)",
    size: "40×40",
  },
  dark: {
    border: "1px solid rgb(212, 212, 216)",
    fill: "rgb(39, 39, 42)",
    number: "rgb(255, 255, 255)",
    size: "40×40",
  },
};

test("only the current page has a visible border, 1px of bg-black-700, at rest, hovered, pressed and focused, in both themes", () =>
  assert.deepEqual(
    read(({ border }) => border),
    expected(
      { light: current.light.border, dark: current.dark.border },
      { light: transparent, dark: transparent },
    ),
  ));

test("the current page's border is 3:1 or more against the page and its own fill, in every state, in both themes", () => {
  for (const [where, looks] of Object.entries(readings))
    for (const state of states) {
      const { border, fill } = looks[2][state];
      for (const [name, beside] of [
        ["the page", pages[where]],
        ["its fill", fill],
      ]) {
        const ratio = contrast(rgbOf(border), rgbOf(beside));
        assert.ok(ratio >= 3, `${state}, ${name} (${where}): ${ratio}:1`);
      }
    }
});

test("the current page's number is txt-black-900 and the others are txt-black-700, in every state, in both themes", () =>
  assert.deepEqual(
    read(({ number }) => number),
    expected(
      { light: current.light.number, dark: current.dark.number },
      { light: "rgb(63, 63, 70)", dark: "rgb(212, 212, 216)" },
    ),
  ));

test("every page number is 40px square, the current one included", () =>
  assert.deepEqual(
    read(({ size }) => size),
    expected(
      { light: "40×40", dark: "40×40" },
      { light: "40×40", dark: "40×40" },
    ),
  ));

// The consumer's classes are primitives, the same in both themes
test("a border and a text colour passed through className replace the current page's, and a fill replaces only its fill, in both themes", () => {
  assert.deepEqual(
    customised,
    Object.fromEntries(
      Object.keys(stylesheets).flatMap((entry) =>
        themes.map((theme) => [
          `${entry}: ${theme}`,
          {
            recoloured: {
              ...current[theme],
              border: "1px solid rgb(220, 38, 38)",
              number: "rgb(185, 28, 28)",
            },
            refilled: { ...current[theme], fill: "rgb(254, 242, 242)" },
          },
        ]),
      ),
    ),
  );
});
