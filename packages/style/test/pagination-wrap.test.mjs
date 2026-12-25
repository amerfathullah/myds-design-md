// Pagination fits phone widths (#383): a list wider than its <nav> wraps, so
// no control sits past the page's start edge, where nothing can scroll to it,
// and the page doesn't scroll sideways. AutoPagination's `simple` and `full`
// types wrap below `sm:` only.
//
// The page is pagination-wrap.page.jsx: the React components themselves,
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
  new URL("./pagination-wrap.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// The stylesheet a Tailwind consumer compiles from the library's sources, and
// full.css. The page's own `flex-nowrap` is an author's class.
const stylesheets = {
  "the Tailwind import": () =>
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  "full.css": () => compileFull(`@source "${pageSource}";`),
};
const widths = [280, 320, 360, 390, 480, 1280];
const directions = ["ltr", "rtl"];

let browser;
// What `measure` reads, by stylesheet, then case, then `<width>px <direction>`
const readings = {};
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
    await page.evaluate(() => document.fonts.ready);
    readings[entry] = {};
    for (const width of widths) {
      await page.setViewportSize({ width, height: 400 });
      for (const direction of directions)
        for (const [name, reading] of Object.entries(
          await page.evaluate(measure, direction),
        ))
          (readings[entry][name] ??= {})[`${width}px ${direction}`] = reading;
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
});
after(() => browser?.close());

// In the page, for each case: the controls and labels not wholly inside the
// window, how far the page scrolls sideways, how many rows the list's items
// are on, and the left and right edges of the items together
function measure(direction) {
  const cases = {};
  for (const name of window.cases) {
    window.show(name, direction);
    const outside = [...document.querySelectorAll("nav button, nav p")]
      .filter((element) => {
        const { left, right } = element.getBoundingClientRect();
        return left < 0 || right > window.innerWidth;
      })
      .map((element) => element.ariaLabel ?? element.textContent);
    // Not `simple`'s empty label
    const items = [...document.querySelectorAll("nav li")]
      .map((item) => item.getBoundingClientRect())
      .filter(({ height }) => height > 0);
    // Items on one row are centred on one line
    const middles = items.map(({ top, bottom }) => Math.round(top + bottom));
    const { scrollWidth, clientWidth } = document.documentElement;
    cases[name] = {
      outside,
      scroll: scrollWidth - clientWidth,
      rows: new Set(middles).size,
      left: Math.min(...items.map(({ left }) => left)),
      right: Math.max(...items.map(({ right }) => right)),
    };
  }
  return cases;
}

// Runs `check` on each stylesheet's readings of each case
const eachCase = (check) => {
  for (const [entry, cases] of Object.entries(readings)) {
    assert.equal(Object.keys(cases).length, 9);
    for (const [name, reading] of Object.entries(cases))
      check(reading, name, `${entry}: ${name}`);
  }
};

test("from 280px up, every control is inside the window and the page doesn't scroll sideways", () => {
  const failures = [];
  eachCase((reading, name, label) => {
    // An author's own choice
    if (name === "hand-built, flex-nowrap") return;
    for (const [at, { outside, scroll }] of Object.entries(reading))
      if (outside.length || scroll)
        failures.push(`${label}, ${at}: ${outside.join(", ")}; ${scroll}px`);
  });
  assert.deepEqual(failures, []);
});

test("at 1280px, every list is on one row, centred, and `full` is 512px wide", () => {
  const lengths = {
    "default, first page": 436,
    "default, middle page": 484,
    "default, maxDisplay 7": 604,
    full: 512,
    "full in Malay": 512,
    "hand-built": 484,
    "hand-built, flex-nowrap": 484,
  };
  eachCase((reading, name, label) => {
    for (const direction of directions) {
      const { rows, left, right } = reading[`1280px ${direction}`];
      assert.equal(rows, 1, label);
      assert.ok(Math.abs(left + right - 1280) <= 1, `${label} is centred`);
      // `simple` is as wide as its labels
      if (!name.startsWith("simple"))
        assert.ok(Math.abs(right - left - lengths[name]) <= 1, label);
    }
  });
});

test("at 390px, a hand-built list wraps, and `flex-nowrap` on PaginationContent keeps it on one row", () => {
  for (const cases of Object.values(readings)) {
    assert.equal(cases["hand-built"]["390px ltr"].rows, 2);
    assert.equal(cases["hand-built, flex-nowrap"]["390px ltr"].rows, 1);
  }
});
