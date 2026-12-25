// The calendar's marks show in light, dark and forced colours, with a light and
// a dark Canvas (#355): the picked day, a range, today, the filled month and
// year, and the open view's caption toggle. In normal colours they are fills
// and text colours, which forced colours replace. Each reading compares a cell
// with the same cell without its mark, without focus or the pointer.
//
// The page is forced-colours-calendar.page.jsx: the Calendar DatePicker and
// DateRangePicker render, bundled with esbuild, on the stylesheet the Tailwind
// import compiles for full.css's sources, and on full.css.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./forced-colours-calendar.page.jsx", import.meta.url),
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
// What readMarks, readBoxes and readSelected read in each mode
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
  readings = await inEachMode(async (page) => ({
    marks: await readMarks(page),
    boxes: await readBoxes(page),
    selected: await readSelected(page),
  }));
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
        await page.waitForSelector("td button");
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

// Whether some pixel of `clip` is 16 or more levels from the same pixel of the
// screenshot `other`, or, without one, from the page's own colour, which the
// corner shows. A range's fill on a day outside the month, the faintest mark,
// is 19 levels from the page in light.
const differs = (shot, clip, other) =>
  decoder.evaluate(
    async ([clip, ...shots]) => {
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
          Math.abs(channel - (b ? b.data[i] : a.corner[i % 4])) >= 16,
      );
    },
    [clip, ...[shot, other].filter(Boolean).map((s) => s.toString("base64"))],
  );

// The day's cell, by its date in 2026
const day = (page, date) => page.locator(`td[data-day="2026-${date}"]`);
// The month or year view's cell
const cell = (page, name) =>
  page.getByRole("grid").getByRole("button", { name, exact: true });
// The caption's month toggle, then its year toggle
const toggle = (page, index) => page.locator("span > button").nth(index);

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

// Each marked day: the case that marks it, its date, and the case that shows
// the same day without the mark
const markedDays = [
  ["a day", "11-12", "plain"],
  ["two days", "11-12", "plain"],
  ["two days", "11-13", "plain"],
  ["a range", "11-10", "plain"],
  ["a range", "11-11", "plain"],
  ["a range", "11-13", "plain"],
  ["a one-day range", "11-12", "plain"],
  ["a range with only a start", "11-12", "plain"],
  ["a range into December", "11-30", "plain"],
  ["a range into December", "12-02", "plain"],
  ["a range into December", "12-03", "plain"],
  ["a day in December", "12-02", "plain"],
  ["a disabled day", "11-12", "disabled"],
  ["today", "11-19", "plain"],
  ["today disabled", "11-19", "disabled"],
  ["today picked", "11-19", "19 picked"],
  ["a range over today", "11-19", "a range over 19"],
];
// In normal colours today has no mark of its own once picked (#522)
const forcedOnly = ["today picked 11-19", "a range over today 11-19"];

// Whether each marked cell differs from the same cell without its mark, by
// the mark's name
async function readMarks(page) {
  const marks = {};
  const shots = {};
  for (const [name, date, without] of markedDays) {
    for (const shown of [name, without]) {
      if (shots[shown]) continue;
      await page.evaluate((shown) => window.show(shown), shown);
      shots[shown] = await page.screenshot();
    }
    const box = await boxOf(day(page, date));
    marks[`${name} ${date}`] = await differs(shots[name], box, shots[without]);
  }

  // The month and year views, opened from November 2026 and then from another
  // month and year, so the filled cell is another one
  for (const [index, view, filled, other] of [
    [0, "month", "Nov", [2026, 9]],
    [1, "year", "2026", [2027, 10]],
  ]) {
    await page.evaluate(() => window.show("plain"));
    const closed = await page.screenshot();
    const open = async () => {
      await toggle(page, index).click();
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.activeElement.blur());
      return {
        shot: await page.screenshot(),
        box: await boxOf(cell(page, filled)),
      };
    };
    const marked = await open();
    marks[`the open ${view} toggle`] = await differs(
      marked.shot,
      await boxOf(toggle(page, index)),
      closed,
    );
    await page.evaluate(
      ([year, month]) => window.show("plain", new Date(year, month, 1)),
      other,
    );
    const unmarked = await open();
    // The year view scrolls its filled year's row to the middle: 2026 and 2027
    // share a row, so the cell is in the same place in both
    assert.deepEqual(unmarked.box, marked.box);
    marks[`the filled ${view}`] = await differs(
      marked.shot,
      marked.box,
      unmarked.shot,
    );
  }
  return marks;
}

// Which edges of a day draw something: 8px of the middle of each, 3px deep,
// clear of the number
async function edges(page, date) {
  const { x, y, width, height } = await boxOf(day(page, date));
  const shot = await page.screenshot();
  const across = { x: x + width / 2 - 4, width: 8, height: 3 };
  const down = { y: y + height / 2 - 4, width: 3, height: 8 };
  const clips = {
    top: { ...across, y },
    right: { ...down, x: x + width - 3 },
    bottom: { ...across, y: y + height - 3 },
    left: { ...down, x },
  };
  const drawn = [];
  for (const [edge, clip] of Object.entries(clips))
    if (await differs(shot, clip)) drawn.push(edge);
  return drawn.join(" ");
}

// The edges that a plain day, a picked one and a range's middle draw
async function readBoxes(page) {
  const boxes = {};
  await page.evaluate(() => window.show("a range"));
  boxes["a plain day"] = await edges(page, "11-17");
  boxes["a range's start"] = await edges(page, "11-10");
  boxes["a range's middle"] = await edges(page, "11-11");
  boxes["a range's end"] = await edges(page, "11-13");
  await day(page, "11-17").hover();
  boxes["a plain day, hovered"] = await edges(page, "11-17");
  await page.mouse.move(0, 0);
  return boxes;
}

// Whether an underline draws on today and on the open month toggle while all
// the page's text is selected: whether a pixel changes once they have none.
// Chromium paints even a transparent underline while a selection spans it.
async function readSelected(page) {
  const selected = {};
  for (const [name, target] of [
    ["today", day(page, "11-19").locator("button")],
    ["the open month toggle", toggle(page, 0)],
  ]) {
    await page.evaluate(() => window.show("today"));
    if (name !== "today") await target.click();
    await page.mouse.move(0, 0);
    await page.keyboard.press("ControlOrMeta+a");
    const shot = await page.screenshot();
    const box = await boxOf(target);
    await target.evaluate((element) => {
      element.style.textDecoration = "none";
    });
    selected[name] = await differs(shot, box, await page.screenshot());
  }
  return selected;
}

test("every mark in the calendar shows, in light, dark and forced colours", () => {
  const missing = Object.entries(readings).flatMap(([name, { marks }]) => {
    assert.equal(Object.keys(marks).length, 21);
    const mode = name.slice(name.indexOf(": ") + 2);
    return Object.keys(marks)
      .filter((mark) => forced(mode) || !forcedOnly.includes(mark))
      .filter((mark) => !marks[mark])
      .map((mark) => `${name}: ${mark}`);
  });
  assert.deepEqual(missing, []);
});

test("under forced colours, only picked and hovered days are boxed, and a range's middle is lined", () => {
  const all = "top right bottom left";
  for (const [name, { boxes }] of Object.entries(readings)) {
    if (!forced(name.slice(name.indexOf(": ") + 2))) continue;
    assert.deepEqual(
      boxes,
      {
        "a plain day": "",
        "a range's start": all,
        "a range's middle": "top bottom",
        "a range's end": all,
        "a plain day, hovered": all,
      },
      name,
    );
  }
});

test("only forced colours draw the underlines, even with all the page's text selected", () => {
  for (const [name, { selected }] of Object.entries(readings)) {
    const drawn = forced(name.slice(name.indexOf(": ") + 2));
    assert.deepEqual(
      selected,
      { today: drawn, "the open month toggle": drawn },
      name,
    );
  }
});
