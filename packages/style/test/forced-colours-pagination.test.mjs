// Pagination's current page shows in light, dark and forced colours, with a
// light and a dark Canvas (#375). Only its button has a box: a border around
// its fill in normal colours (#580), and the border alone under forced
// colours, which paint the fill as Canvas and would box every page's button.
// Each reading compares a page's button with the same button while
// another page is current, without focus or the pointer.
//
// The page is forced-colours-pagination.page.jsx: the AutoPagination itself,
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
  new URL("./forced-colours-pagination.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// The stylesheet a Tailwind consumer compiles from the library's sources, and
// full.css
const stylesheets = {
  "the Tailwind import": () => compile(fullCssSources()),
  "full.css": () => compileFull(),
};

// Each mode: `.dark` on `<html>`, as ThemeProvider sets it, and Playwright's
// `forcedColors` and `colorScheme`. Forced colours take the Canvas their
// colour scheme gives: white in light, black in dark.
const modes = {
  light: { dark: false, forcedColors: "none", colorScheme: "light" },
  dark: { dark: true, forcedColors: "none", colorScheme: "dark" },
  "forced colours, light Canvas": {
    dark: false,
    forcedColors: "active",
    colorScheme: "light",
  },
  "forced colours, dark Canvas": {
    dark: true,
    forcedColors: "active",
    colorScheme: "dark",
  },
  "forced colours, dark Canvas under the light theme": {
    dark: false,
    forcedColors: "active",
    colorScheme: "dark",
  },
};
const forced = (mode) => modes[mode].forcedColors === "active";

let browser;
let decoder;
let script;
// What readPages reads in each mode
let readings;
const css = {};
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
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  for (const [entry, stylesheet] of Object.entries(stylesheets))
    css[entry] = await stylesheet();
  browser = await chromium.launch();
  decoder = await browser.newPage();
  readings = await inEachMode(readPages);
});
after(() => browser?.close());

// Transitions and animations off, so each state reads as it ends
const html = (css) =>
  `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;

// Runs `read` on a fresh page for each stylesheet and mode, and collects what
// it returns under the stylesheet's and the mode's names
async function inEachMode(read) {
  const readings = {};
  for (const entry of Object.keys(stylesheets)) {
    for (const [mode, { dark, forcedColors, colorScheme }] of Object.entries(
      modes,
    )) {
      const context = await browser.newContext({ forcedColors, colorScheme });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.setContent(html(css[entry]));
        await page.waitForSelector("nav button");
        await page.evaluate(
          (dark) => document.documentElement.classList.toggle("dark", dark),
          dark,
        );
        readings[`${entry}: ${mode}`] = await read(page);
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    }
  }
  return readings;
}

// Whether some pixel of `clip` is `levels` or more from the same pixel of the
// screenshot `other`, or, without one, from the page's own colour, which the
// corner shows
const differs = (shot, clip, levels, other) =>
  decoder.evaluate(
    async ([clip, levels, ...shots]) => {
      const [a, b] = await Promise.all(
        shots.map(async (png) => {
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0);
          const read = (x, y, width, height) =>
            context.getImageData(x, y, width, height).data;
          return {
            corner: read(0, 0, 1, 1),
            data: read(clip.x, clip.y, clip.width, clip.height),
          };
        }),
      );
      return a.data.some(
        (channel, i) =>
          Math.abs(channel - (b ? b.data[i] : a.corner[i % 4])) >= levels,
      );
    },
    [
      clip,
      levels,
      ...[shot, other].filter(Boolean).map((s) => s.toString("base64")),
    ],
  );

// The button of a page
const button = (page, number) =>
  page.getByRole("button", { name: `page ${number}`, exact: true });

// The whole pixels inside an element's box
async function boxOf(element) {
  const { x, y, width, height } = await element.boundingBox();
  const [left, top] = [Math.ceil(x), Math.ceil(y)];
  return {
    x: left,
    y: top,
    width: Math.floor(x + width) - left,
    height: Math.floor(y + height) - top,
  };
}

// Whether a page's button draws a box: 8px of the middle of its top edge, 3px
// deep, clear of the number. 32 levels is more than the fill's own colour.
async function boxed(page, number) {
  const { x, y, width } = await boxOf(button(page, number));
  const clip = { x: x + width / 2 - 4, y, width: 8, height: 3 };
  return differs(await page.screenshot(), clip, 32);
}

const numbers = [1, 2, 3, 4, 5];

// `marked`: the pages whose button differs from the same button while another
// page is current, by 8 levels, under the fill's 11 in light and 15 in dark. `boxes`: the pages with a box, by the
// current page, and with page 4 hovered while page 2 is current.
async function readPages(page) {
  const shots = {};
  const boxes = {};
  const read = async (state) => {
    boxes[state] = [];
    for (const number of numbers)
      if (await boxed(page, number)) boxes[state].push(number);
  };
  for (const current of numbers) {
    await page.evaluate((current) => window.show(current), current);
    shots[current] = await page.screenshot();
    await read(`page ${current}`);
  }
  await page.evaluate(() => window.show(2));
  await button(page, 4).hover();
  await read("page 2, page 4 hovered");

  const marked = [];
  for (const number of numbers) {
    const clip = await boxOf(button(page, number));
    const other = shots[number === 1 ? 2 : 1];
    if (await differs(shots[number], clip, 8, other)) marked.push(number);
  }
  return { marked, boxes };
}

test("the current page looks different from the other pages, in light, dark and forced colours", () =>
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(readings).map(([name, { marked }]) => [name, marked]),
    ),
    Object.fromEntries(Object.keys(readings).map((name) => [name, numbers])),
  ));

test("only the current page is boxed, and under forced colours a hovered one too", () => {
  const boxes = {
    "page 1": [1],
    "page 2": [2],
    "page 3": [3],
    "page 4": [4],
    "page 5": [5],
  };
  for (const [name, reading] of Object.entries(readings))
    assert.deepEqual(
      reading.boxes,
      {
        ...boxes,
        "page 2, page 4 hovered": forced(name.slice(name.indexOf(": ") + 2))
          ? [2, 4]
          : [2],
      },
      name,
    );
});
