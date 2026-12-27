// An unchecked Radio, Checkbox and DataTable row radio, and a Switch that's
// off, show in normal colours by a 1px `bg-black-500` border, `bg-black-700`
// while hovered, at 3:1 or more against the page in light and dark (#520).
//
// The page is control-border.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources, and on full.css. Forced colours are
// forced-colours-checked.test.mjs's.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./control-border.page.jsx", import.meta.url),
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

const sizes = ["small", "medium", "large"];

let browser;
// What readBorders reads, and the page's colour, in each theme, under each
// stylesheet
const borders = {};
const pages = {};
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
      // The page has checked the last row radio and then disabled it
      await page.waitForSelector(
        '[data-control="row radio, fieldset, checked"] tbody input:checked:disabled',
      );
      for (const theme of themes) {
        await page.evaluate(
          (dark) => document.documentElement.classList.toggle("dark", dark),
          theme === "dark",
        );
        borders[`${entry}: ${theme}`] = await readBorders(page);
        pages[`${entry}: ${theme}`] = await page.evaluate(
          () => getComputedStyle(document.body).backgroundColor,
        );
      }
      assert.deepEqual(errors, []);
      await page.close();
    }),
  );
});
after(() => browser?.close());

// The element that draws each kind of control's border
const drawnBy = {
  checkbox: "button",
  radio: "button",
  switch: "input + span",
  row: "tbody div:has(> input)",
};

// Each control's border, at rest and hovered, by its name, such as
// "1px solid rgb(107, 107, 116)", or "none"
async function readBorders(page) {
  const readings = {};
  for (const box of await page.locator("[data-control]").all()) {
    const name = await box.getAttribute("data-control");
    const control = box.locator(drawnBy[name.split(" ")[0]]);
    const border = () =>
      control.evaluate((element) => {
        const { borderStyle, borderWidth, borderColor } =
          getComputedStyle(element);
        return borderStyle === "none"
          ? "none"
          : `${borderWidth} ${borderStyle} ${borderColor}`;
      });
    await page.mouse.move(0, 0);
    const rest = await border();
    await control.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await control.boundingBox();
    // The mouse, not `hover()`, which waits for a disabled control to enable
    await page.mouse.move(x + width / 2, y + height / 2);
    readings[name] = { rest, hovered: await border() };
  }
  return readings;
}

// The readings of the controls `names`, in each theme under every stylesheet
const read = (names) =>
  Object.fromEntries(
    Object.entries(borders).map(([where, readings]) => [
      where,
      Object.fromEntries(names.map((name) => [name, readings[name]])),
    ]),
  );
// What `expected` gives for each name in each theme, under every stylesheet
const inEachTheme = (names, expected) =>
  Object.fromEntries(
    Object.keys(stylesheets).flatMap((entry) =>
      themes.map((theme) => [
        `${entry}: ${theme}`,
        Object.fromEntries(names.map((name) => [name, expected(theme, name)])),
      ]),
    ),
  );

// `bg-black-500` and `bg-black-700`, by theme
const colours = {
  light: {
    rest: [107, 107, 116],
    hovered: [63, 63, 70],
  },
  dark: { rest: [107, 107, 116], hovered: [212, 212, 216] },
};
const solid = (rgb) => `1px solid rgb(${rgb.join(", ")})`;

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

test("an enabled, unchecked control has a 1px border at 3:1 or more against the page, bg-black-500 at rest and bg-black-700 hovered, in every size, in both themes", () => {
  const names = [
    ...["checkbox", "radio", "switch"].flatMap((kind) =>
      sizes.map((size) => `${kind} ${size}, enabled, unchecked`),
    ),
    "row radio, enabled, unchecked",
  ];
  assert.deepEqual(
    read(names),
    inEachTheme(names, (theme) => ({
      rest: solid(colours[theme].rest),
      hovered: solid(colours[theme].hovered),
    })),
  );
  for (const [where, readings] of Object.entries(borders))
    for (const name of names)
      for (const state of ["rest", "hovered"]) {
        const ratio = contrast(
          rgbOf(readings[name][state]),
          rgbOf(pages[where]),
        );
        assert.ok(ratio >= 3, `${name}, ${state} (${where}): ${ratio}:1`);
      }
});

// main's borders (83fd750), before #520, measured in this harness: `none`
// where a checkbox drops its border, and the 1px or, on a checked switch, the
// wider transparent borders that only forced colours paint (#334)
const transparent = (width) => `${width}px solid rgba(0, 0, 0, 0)`;
const same = (border) => ({ rest: border, hovered: border });
const faint = {
  light: {
    rest: "1px solid rgb(228, 228, 231)",
    hovered: "1px solid rgb(212, 212, 216)",
  },
  dark: {
    rest: "1px solid rgb(39, 39, 42)",
    hovered: "1px solid rgb(63, 63, 70)",
  },
};
const checkedBorder = (name) => {
  if (name.startsWith("checkbox")) return same("none");
  if (!name.startsWith("switch")) return same(transparent(1));
  const [, size] = name.match(/^switch (\w+)/);
  return same(transparent({ small: 8, medium: 10, large: 12 }[size]));
};
// The names of the controls the page renders that match `pattern`
const matching = (pattern) =>
  Object.keys(Object.values(borders)[0]).filter((name) => pattern.test(name));

test("a checked or indeterminate control's border is as on main, at rest and hovered, enabled and disabled, in both themes", () => {
  const names = matching(/, (checked|indeterminate)$/);
  assert.equal(names.length, 42);
  assert.deepEqual(
    read(names),
    inEachTheme(names, (_, name) => checkedBorder(name)),
  );
});

test("a disabled, unchecked control's border is as faint as on main, at rest and hovered, by the prop and in a disabled fieldset, in both themes", () => {
  const names = matching(/, (disabled|disabled button|fieldset), unchecked$/);
  assert.equal(names.length, 23);
  assert.deepEqual(
    read(names),
    inEachTheme(names, (theme, name) =>
      name.startsWith("switch") ? same(transparent(1)) : faint[theme],
    ),
  );
});

test("a border colour passed through className replaces the border at rest on an enabled, unchecked Checkbox, Radio and Switch, in both themes", () => {
  const names = ["checkbox", "radio", "switch"].map(
    (kind) => `${kind} recoloured`,
  );
  // `danger-600`, a primitive, the same in both themes. Hovered, the border
  // is the library's, unless the consumer passes a `hover:` colour as well
  assert.deepEqual(
    read(names),
    inEachTheme(names, (theme) => ({
      rest: "1px solid rgb(220, 38, 38)",
      hovered: solid(colours[theme].hovered),
    })),
  );
});
