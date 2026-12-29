// A Tabs shows which tab is selected in light, dark and forced colours, with
// a light and a dark Canvas, in every variant and size (#318). The `line` bar
// and the `pill` and `enclosed` fills are backgrounds, which forced colours
// paint as Canvas, so a 2px line under the selected tab's label marks it
// there. Normal colours show that line on `pill` and `enclosed` too, whose
// fills are under 3:1 (#503). The first test compares one tab with itself,
// unselected and then selected with focus gone, so any pixel that changes is
// the selection's mark.
//
// A tab with keyboard focus shows the guideline's 3px ring, or its 2px outline
// under forced colours, whole on all four sides, selected or not and wherever
// it is in the list (#615).
//
// The page is tabs-selected.page.jsx: the React components themselves,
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
  new URL("./tabs-selected.page.jsx", import.meta.url),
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
};

// Each variant and size, as the page names them
const looks = ["line", "pill", "enclosed"].flatMap((variant) =>
  ["small", "medium"].map((size) => `${variant} ${size}`),
);

let browser;
let decoder;
let script;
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
});
after(() => browser?.close());

// Transitions and animations off, so each state reads as it ends
const html = (css) =>
  `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;

// Runs `read` on a fresh page for each stylesheet and mode, side by side, as
// each has a context of its own, and collects what it returns under the
// stylesheet's and the mode's names. `read` gets the mode's name too.
async function inEachMode(read) {
  const readings = await Promise.all(
    Object.keys(stylesheets).flatMap((entry) =>
      Object.entries(modes).map(
        async ([mode, { dark, forcedColors, colorScheme }]) => {
          const context = await browser.newContext({
            forcedColors,
            colorScheme,
          });
          try {
            const page = await context.newPage();
            const errors = [];
            page.on("pageerror", (error) => errors.push(error.message));
            await page.setContent(html(css[entry]));
            await page.waitForSelector("[data-test]");
            await page.evaluate(
              (dark) => document.documentElement.classList.toggle("dark", dark),
              dark,
            );
            const reading = await read(page, mode);
            assert.deepEqual(errors, []);
            return [`${entry}: ${mode}`, reading];
          } finally {
            await context.close();
          }
        },
      ),
    ),
  );
  return Object.fromEntries(readings);
}

// What `expected` gives for each mode, under every stylesheet
const inAllModes = (expected) =>
  Object.fromEntries(
    Object.keys(stylesheets).flatMap((entry) =>
      Object.keys(modes).map((mode) => [`${entry}: ${mode}`, expected(mode)]),
    ),
  );

// The TabsList of a look, such as "line small", and its tabs
const listOf = (page, look, activationMode = "automatic") =>
  page.locator(`[data-test="${look} ${activationMode}"]`);
const tabsOf = (page, look, activationMode) =>
  listOf(page, look, activationMode).getByRole("tab");

const blur = (page) => page.evaluate(() => document.activeElement.blur());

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

// Whether some channel of some pixel differs by 32 or more, so not by
// anti-aliasing alone
const differs = (a, b) =>
  a.some((row, y) =>
    row.some((pixel, x) =>
      pixel.some((channel, i) => Math.abs(channel - b[y][x][i]) >= 32),
    ),
  );

test("a tab looks different selected and unselected, in every variant and size, in light, dark and forced colours", async () => {
  const actual = await inEachMode(async (page) => {
    const readings = {};
    for (const look of looks) {
      const tabs = tabsOf(page, look);
      // The second tab, and the 12px under it, where `line` draws its bar
      const { x, y, width, height } = await tabs.nth(1).boundingBox();
      const clip = { x, y, width, height: height + 12 };
      const unselected = await pixels(page, clip);
      await tabs.nth(0).focus();
      await page.keyboard.press("ArrowRight");
      // Radix moves focus, and so the selection, in a timeout
      await tabs.nth(1).and(page.locator("[aria-selected=true]")).waitFor();
      await blur(page);
      readings[look] = differs(unselected, await pixels(page, clip));
    }
    return readings;
  });
  assert.deepEqual(
    actual,
    inAllModes(() => Object.fromEntries(looks.map((look) => [look, true]))),
  );
});

test("a `line` TabsList's baseline is a 1px row 8px under the list, in light, dark and forced colours", async () => {
  const actual = await inEachMode(async (page) => {
    const readings = {};
    for (const look of looks.filter((look) => look.startsWith("line"))) {
      const { x, y, width, height } = await listOf(page, look).boundingBox();
      // One column under the list, clear of the first tab's bar
      const column = await pixels(page, {
        x: x + width - 1,
        y: y + height,
        width: 1,
        height: 12,
      });
      const surface = String(column.at(-1)[0]);
      readings[look] = column.flatMap(([pixel], row) =>
        String(pixel) === surface ? [] : [row],
      );
    }
    return readings;
  });
  assert.deepEqual(
    actual,
    inAllModes(() => ({ "line small": [8], "line medium": [8] })),
  );
});

// How many rows under a tab's label, inside its border, hold a line as wide
// as its content box: drawn all along the box, and not 2px past either end
async function underlineRows(page, tab) {
  const { x, y, width, height } = await tab.boundingBox();
  const { inline, block } = await tab.evaluate((element) => {
    const { borderLeftWidth, paddingLeft, paddingBottom } =
      getComputedStyle(element);
    return {
      inline: parseFloat(borderLeftWidth) + parseFloat(paddingLeft),
      block: parseFloat(paddingBottom),
    };
  });
  const left = Math.ceil(x + inline);
  const right = Math.floor(x + width - inline);
  const rows = await pixels(page, {
    x: left - 2,
    y: y + height - 1 - block,
    width: right - left + 4,
    height: block,
  });
  // The row right under the label is the tab's own surface
  const surface = rows[0][Math.floor(rows[0].length / 2)];
  const drawn = (pixel) =>
    pixel.some((channel, i) => Math.abs(channel - surface[i]) >= 128);
  return rows.filter(
    (row) =>
      row.slice(2, -2).every(drawn) && !drawn(row[0]) && !drawn(row.at(-1)),
  ).length;
}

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

test("in light and dark, the selected `pill` and `enclosed` tab has a 2px `txt-primary` line under its label, at least 3:1 with its fill, and forced colours paint it in the text colour (#503)", async () => {
  const actual = await inEachMode(async (page) => {
    const readings = {};
    for (const look of looks.filter((look) => !look.startsWith("line"))) {
      const tab = tabsOf(page, look).nth(0);
      const { x, y, width, height } = await tab.boundingBox();
      const padding = await tab.evaluate((element) =>
        parseFloat(getComputedStyle(element).paddingBottom),
      );
      // The middle column of the padding under the label, inside the border
      const column = await pixels(page, {
        x: Math.round(x + width / 2),
        y: y + height - 1 - padding,
        width: 1,
        height: padding,
      });
      const [[fill]] = column;
      const line = column
        .map(([pixel]) => pixel)
        .filter((pixel) => String(pixel) !== String(fill));
      readings[look] = {
        line: line.map(String),
        "at least 3:1 with the fill":
          line.length > 0 && line.every((pixel) => contrast(pixel, fill) >= 3),
      };
    }
    return readings;
  });
  // `txt-primary` is primary-600 in light and primary-400 in dark. Forced
  // colours paint the line in the text colour of their Canvas.
  const colours = {
    light: "37,99,235",
    dark: "99,148,255",
    "forced colours, light Canvas": "0,0,0",
    "forced colours, dark Canvas": "255,255,255",
  };
  assert.deepEqual(
    actual,
    inAllModes((mode) => {
      const reading = {
        line: [colours[mode], colours[mode]],
        "at least 3:1 with the fill": true,
      };
      return {
        "pill small": reading,
        "pill medium": reading,
        "enclosed small": reading,
        "enclosed medium": reading,
      };
    }),
  );
});

test("with manual activation, moving focus leaves the 2px line under the selected tab's label only, and normal colours don't show it on `line`", async () => {
  const actual = await inEachMode(async (page) => {
    const readings = {};
    for (const look of looks) {
      const tabs = tabsOf(page, look, "manual");
      await tabs.nth(0).focus();
      await page.keyboard.press("ArrowRight");
      await tabs.nth(1).and(page.locator(":focus")).waitFor();
      assert.equal(await tabs.nth(0).getAttribute("aria-selected"), "true");
      readings[look] = [];
      for (const tab of await tabs.all())
        readings[look].push(await underlineRows(page, tab));
    }
    return readings;
  });
  assert.deepEqual(
    actual,
    inAllModes((mode) => {
      const line = modes[mode].forcedColors === "active" ? 2 : 0;
      return {
        "line small": [line, 0, 0],
        "line medium": [line, 0, 0],
        "pill small": [2, 0, 0],
        "pill medium": [2, 0, 0],
        "enclosed small": [2, 0, 0],
        "enclosed medium": [2, 0, 0],
      };
    }),
  );
});

test("a tab's label has the same space on both sides, its border and side padding, in every variant and size (#503)", async () => {
  const actual = await inEachMode(async (page) => {
    const readings = {};
    for (const look of looks) {
      readings[look] = await tabsOf(page, look)
        .nth(0)
        .evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const label = range.getBoundingClientRect();
          const tab = element.getBoundingClientRect();
          return [label.left - tab.left, tab.right - label.right].map(
            (space) => Math.round(space * 10) / 10,
          );
        });
    }
    return readings;
  });
  assert.deepEqual(
    actual,
    inAllModes(() => ({
      "line small": [11, 11],
      "line medium": [13, 13],
      "pill small": [11, 11],
      "pill medium": [13, 13],
      "enclosed small": [11, 11],
      "enclosed medium": [13, 13],
    })),
  );
});

// Which of the 4px outside each side of `tab` are `colour`, counted out from
// its edge, all along the side's straight part: "0,1,2" for a whole 3px ring.
// A side that differs along its length gives each reading, so a ring that
// something covers in part reads as two or more.
async function ringPixels(page, tab, colour) {
  const reach = 4;
  const { x, y, width, height } = await tab.boundingBox();
  // `rounded-full` computes to far more than the tab's size, and paints as
  // half its shorter side
  const radius = Math.min(
    await tab.evaluate((element) =>
      Math.ceil(parseFloat(getComputedStyle(element).borderTopLeftRadius)),
    ),
    width / 2,
    height / 2,
  );
  const rows = await pixels(page, {
    x: x - reach,
    y: y - reach,
    width: width + 2 * reach,
    height: height + 2 * reach,
  });
  const drawn = ([column, row]) =>
    rows[row][column].every((channel, i) => Math.abs(channel - colour[i]) < 32);
  // The positions along a side `length` long, clear of its rounded corners. A
  // `pill` tab's left and right sides are all corner, so only the two in their
  // middle.
  const along = (length) => {
    const start = Math.min(radius, length / 2 - 1);
    return Array.from(
      { length: length - 2 * start },
      (_, i) => reach + start + i,
    );
  };
  const columns = along(width);
  const lines = along(height);
  const side = (positions, pointAt) => [
    ...new Set(
      positions.map((position) =>
        Array.from({ length: reach }, (_, out) => out)
          .filter((out) => drawn(pointAt(position, out)))
          .join(),
      ),
    ),
  ];
  return {
    top: side(columns, (column, out) => [column, reach - 1 - out]),
    bottom: side(columns, (column, out) => [column, reach + height + out]),
    left: side(lines, (line, out) => [reach - 1 - out, line]),
    right: side(lines, (line, out) => [reach + width + out, line]),
  };
}

test("a tab with keyboard focus shows a 3px `fr-primary` ring, or its 2px outline under forced colours, whole on all four sides, on the first, middle and last tab, selected and unselected, in every variant and size (#615)", async () => {
  // `fr-primary` is primary-700 in light and primary-300 in dark. Forced
  // colours paint the outline in a system colour, which can be translucent, so
  // its colour is read from the tab and laid over the Canvas.
  const ringColours = { light: [29, 78, 216], dark: [150, 183, 255] };
  const ringColour = async (tab, mode) => {
    if (modes[mode].forcedColors === "none") return ringColours[mode];
    const outline = await tab.evaluate(
      (element) => getComputedStyle(element).outlineColor,
    );
    const [r, g, b, a = 1] = outline.match(/[\d.]+/g).map(Number);
    const canvas = modes[mode].dark ? 0 : 255;
    return [r, g, b].map((channel) => channel * a + canvas * (1 - a));
  };
  const focusable = ["first", "middle", "last"];
  const actual = await inEachMode(async (page, mode) => {
    const readings = {};
    for (const look of looks) {
      const tabs = tabsOf(page, look, "manual");
      // Moves focus to the tab at `index` with the arrow keys
      const arrowTo = async (index) => {
        await page.keyboard.press("Home");
        await tabs.nth(0).and(page.locator(":focus")).waitFor();
        for (let i = 1; i <= index; i++) {
          await page.keyboard.press("ArrowRight");
          await tabs.nth(i).and(page.locator(":focus")).waitFor();
        }
      };
      await tabs.nth(0).focus();
      for (const [index, position] of focusable.entries())
        for (const [state, selected] of [
          ["selected", index],
          ["unselected", (index + 1) % focusable.length],
        ]) {
          await arrowTo(selected);
          await page.keyboard.press("Enter");
          await tabs
            .nth(selected)
            .and(page.locator("[aria-selected=true]"))
            .waitFor();
          await arrowTo(index);
          readings[`${look}, ${position}, ${state}`] = await ringPixels(
            page,
            tabs.nth(index),
            await ringColour(tabs.nth(index), mode),
          );
        }
      await blur(page);
    }
    return readings;
  });
  assert.deepEqual(
    actual,
    inAllModes((mode) => {
      // `outline-hidden`'s outline is 2px out from the tab
      const side = [modes[mode].forcedColors === "active" ? "2,3" : "0,1,2"];
      const ring = { top: side, bottom: side, left: side, right: side };
      return Object.fromEntries(
        looks.flatMap((look) =>
          focusable.flatMap((position) =>
            ["selected", "unselected"].map((state) => [
              `${look}, ${position}, ${state}`,
              ring,
            ]),
          ),
        ),
      );
    }),
  );
});
