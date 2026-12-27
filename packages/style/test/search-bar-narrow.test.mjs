// A narrow SearchBar keeps its buttons inside it (#564). The input grows to
// fill the bar, and it has to shrink too: a text input is about 20 characters
// wide by default, so in a bar narrower than that and the buttons together,
// the buttons were pushed out past the bar's edge, and at 320px the page
// could scroll sideways.
//
// The page is search-bar-narrow.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources, and on full.css.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./search-bar-narrow.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// The page's own `min-w-64` is an author's class
const stylesheets = {
  "the Tailwind import": () =>
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  "full.css": () => compileFull(`@source "${pageSource}";`),
};
const widths = [280, 320, 375, 1280];
const authored = "min-w-64";

let browser;
// What `measure` reads, with the stylesheet, width and direction it's for
const readings = [];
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
  for (const [entry, stylesheet] of Object.entries(stylesheets)) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setContent(
      `<!doctype html><html><head><style>${await stylesheet()}</style></head><body><div id="root"></div><script>${script}</script></body></html>`,
    );
    for (const width of widths) {
      await page.setViewportSize({ width, height: 400 });
      for (const direction of ["ltr", "rtl"])
        for (const reading of await page.evaluate(measure, direction))
          readings.push({
            ...reading,
            width,
            at: `${entry}: ${reading.name}, ${width}px ${direction}`,
          });
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
});
after(() => browser?.close());

// In the page, for each case: the parts not wholly inside the bar, how far
// the page scrolls sideways, the input's width, and the room in the bar that
// the input leaves empty
function measure(direction) {
  return window.cases.map((name) => {
    window.show(name, direction);
    const bar = document.querySelector("[data-testid=bar]");
    const { left, right } = bar.getBoundingClientRect();
    const parts = [...bar.children].map((part) => ({
      name: part.ariaLabel,
      box: part.getBoundingClientRect(),
    }));
    const style = getComputedStyle(bar);
    const spent = [
      style.paddingLeft,
      style.paddingRight,
      style.borderLeftWidth,
      style.borderRightWidth,
      ...parts.slice(1).map(() => style.columnGap),
    ].reduce((sum, length) => sum + parseFloat(length), 0);
    const { scrollWidth, clientWidth } = document.documentElement;
    return {
      name,
      outside: parts
        .filter(({ box }) => box.left < left || box.right > right)
        .map((part) => part.name),
      scroll: scrollWidth - clientWidth,
      input: parts[0].box.width,
      empty:
        right -
        left -
        spent -
        parts.reduce((sum, { box }) => sum + box.width, 0),
    };
  });
}

test("from 280px up, every part is inside the bar and the page doesn't scroll sideways", () => {
  const bars = readings.filter(({ name }) => name !== authored);
  // Six bars, at each width, in two directions, on two stylesheets
  assert.equal(bars.length, 6 * widths.length * 2 * 2);
  assert.deepEqual(
    bars
      .filter(({ outside, scroll }) => outside.length || scroll > 0)
      .map(({ at, outside, scroll }) => `${at}: ${outside}; ${scroll}px`),
    [],
  );
});

test("the input fills the room the buttons leave", () => {
  for (const { at, name, empty } of readings)
    if (name !== authored) assert.ok(Math.abs(empty) < 1, `${at}: ${empty}px`);
});

test("a `min-w-*` on SearchBarInput wins", () => {
  const bars = readings.filter(
    ({ name, width }) => name === authored && width === 320,
  );
  assert.equal(bars.length, 4);
  for (const { at, input } of bars) assert.equal(input, 256, at);
});
