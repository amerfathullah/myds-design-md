// Radio, Switch and a DataTable's row radios show, and show whether they're
// checked, in light, dark and forced colours, with a light and a dark Canvas
// (#334). Their marks in normal colours, the fill, the dot, the track and the
// thumb, are backgrounds, which forced colours paint as Canvas. Each reading
// compares one control with itself, unchecked and then checked, without focus.
//
// The page is forced-colours-checked.page.jsx: the React components
// themselves, bundled with esbuild, on the stylesheet the Tailwind import
// compiles for full.css's sources, and on full.css.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./forced-colours-checked.page.jsx", import.meta.url),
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
// What readStates reads in each mode
let states;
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
  states = await inEachMode(readStates);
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
        await page.waitForSelector("[data-control]");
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

// The pixels of `clip`, as rows of [r, g, b]
async function pixels(page, clip) {
  const png = await page.screenshot({ clip });
  return decoder.evaluate(
    async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      return Array.from({ length: image.height }, (_, y) => {
        const { data } = context.getImageData(0, y, image.width, 1);
        return Array.from({ length: image.width }, (_, x) => [
          ...data.slice(x * 4, x * 4 + 3),
        ]);
      });
    },
    `data:image/png;base64,${png.toString("base64")}`,
  );
}

// How far apart two pixels are, by the channel that differs most
const distance = (a, b) =>
  Math.max(...a.map((channel, i) => Math.abs(channel - b[i])));

// The pixels of each control's box and 4px around it, by the control's name
async function readControls(page) {
  const controls = {};
  for (const box of await page.locator("[data-control]").all()) {
    // A Radio's button, a Switch's track or a row radio's wrapper
    const control = box
      .locator("button[role=radio], [role=switch] + span, div:has(> input)")
      .first();
    const { x, y, width, height } = await control.boundingBox();
    controls[await box.getAttribute("data-control")] = await pixels(page, {
      x: x - 4,
      y: y - 4,
      width: width + 8,
      height: height + 8,
    });
  }
  return controls;
}

// Each control unchecked, and then checked with focus gone
async function readStates(page) {
  const unchecked = await readControls(page);
  // The second table's row can be selected only until the table is locked
  await page.evaluate(() => window.show({ checked: true, locked: false }));
  for (const row of await page.locator("tbody input[type=radio]").all())
    await row.click();
  await page.evaluate(() => {
    window.show({ checked: true, locked: true });
    document.activeElement.blur();
  });
  await page.mouse.move(0, 0);
  assert.equal(await page.locator("tbody input:checked").count(), 2);
  return { unchecked, checked: await readControls(page) };
}

// The pixel furthest from the page's own colour, which the corner shows
const ink = (rows) => {
  const surface = rows[0][0];
  return rows
    .flat()
    .reduce((ink, pixel) =>
      distance(pixel, surface) > distance(ink, surface) ? pixel : ink,
    );
};

// 32 or more levels off, so not by anti-aliasing alone
const draws = (rows) => distance(ink(rows), rows[0][0]) >= 32;
const differs = (a, b) =>
  a.some((row, y) => row.some((pixel, x) => distance(pixel, b[y][x]) >= 32));

// The names of the controls `fails` holds for in each mode, where it holds
// for any
const failing = (fails, applies = () => true) =>
  Object.entries(states).flatMap(([name, { unchecked, checked }]) => {
    if (!applies(name.slice(name.indexOf(": ") + 2))) return [];
    const controls = Object.keys(unchecked);
    assert.equal(controls.length, 20);
    return controls
      .filter((control) => fails(unchecked, checked, control))
      .map((control) => `${name}: ${control}`);
  });

test("every control looks different checked and unchecked, in light, dark and forced colours", () =>
  assert.deepEqual(
    failing(
      (unchecked, checked, control) =>
        !differs(unchecked[control], checked[control]),
    ),
    [],
  ));

test("under forced colours, every control draws something, checked and unchecked", () => {
  assert.deepEqual(
    failing((unchecked, _, control) => !draws(unchecked[control]), forced),
    [],
    "unchecked",
  );
  assert.deepEqual(
    failing((_, checked, control) => !draws(checked[control]), forced),
    [],
    "checked",
  );
});

test("under forced colours, a disabled control is drawn in another colour than an enabled one", () =>
  assert.deepEqual(
    failing((unchecked, checked, control) => {
      const enabled = control.replace(/ \w+$/, " enabled");
      return (
        control !== enabled &&
        [unchecked, checked].some(
          (state) => distance(ink(state[control]), ink(state[enabled])) < 32,
        )
      );
    }, forced),
    [],
  ));
