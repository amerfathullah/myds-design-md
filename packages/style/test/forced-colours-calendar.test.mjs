// The calendar's marks show in light, dark and forced colours, with a light and
// a dark Canvas (#355): the picked day, a range, today, the filled month and
// year, and the open view's caption toggle. In normal colours all but today's
// underline (#522) are fills and text colours, which forced colours replace.
// Each mark's reading compares a cell with the same cell without its mark,
// without focus or the pointer. A disabled today's text colour, in normal
// colours, is read here too.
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
// What each read* function reads in each mode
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
  // The pixels of `clip` in a screenshot, as RGBA channels
  await decoder.evaluate(() => {
    window.pixels = async (png, { x, y, width, height }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      return context.getImageData(x, y, width, height).data;
    };
  });
  readings = await inEachMode(async (page) => ({
    marks: await readMarks(page),
    boxes: await readBoxes(page),
    selected: await readSelected(page),
    underlines: await readUnderlines(page),
    disabled: await readDisabled(page),
  }));
});
after(() => browser?.close());

// Transitions and animations off, so each state reads as it ends
const html = (css) =>
  `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;

// Runs `read` on a fresh page for each stylesheet and mode, a stylesheet's modes
// at once, and collects what it returns under the stylesheet's and the mode's
// names
async function inEachMode(read) {
  const readings = {};
  for (const entry of Object.keys(stylesheets)) {
    const inModes = await Promise.all(
      Object.entries(modes).map(async ([mode, options]) => [
        `${entry}: ${mode}`,
        await inMode(css[entry], options, read),
      ]),
    );
    Object.assign(readings, Object.fromEntries(inModes));
  }
  return readings;
}
async function inMode(css, { dark, forcedColors, colorScheme }, read) {
  const context = await browser.newContext({ forcedColors, colorScheme });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setContent(html(css));
    await page.waitForSelector("td button");
    await page.evaluate(
      (dark) => document.documentElement.classList.toggle("dark", dark),
      dark,
    );
    const reading = await read(page);
    assert.deepEqual(errors, []);
    return reading;
  } finally {
    await context.close();
  }
}

// Whether some pixel of `clip` is 16 or more levels from the same pixel of the
// screenshot `other`, or, without one, from the page's own colour, which the
// corner shows. A range's fill on a day outside the month, the faintest mark,
// is 19 levels from the page in light.
const differs = (shot, clip, other) =>
  decoder.evaluate(
    async ([clip, shot, other]) => {
      const a = await window.pixels(shot, clip);
      const b = other
        ? await window.pixels(other, clip)
        : await window.pixels(shot, { x: 0, y: 0, width: 1, height: 1 });
      return a.some((channel, i) => Math.abs(channel - b[i % b.length]) >= 16);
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
  ["today of two picked", "11-19", "19 of two picked"],
  ["a range from today", "11-19", "a range from 19"],
  ["a range to today", "11-19", "a range to 19"],
  ["today outside the month", "12-02", "plain"],
];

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

// The pixels of `clip` 16 or more levels apart in two screenshots, as `differs`
// counts them, since Chromium 161 can redraw a hovered box's rounded corners one
// level off when only the text changes. Reads the `rows` they're
// on, from the clip's top, and their commonest `colours`, each as the first
// screenshot's, the second's and how many pixels
const changed = (shot, clip, other) =>
  decoder.evaluate(
    async ([clip, ...shots]) => {
      const [a, b] = await Promise.all(
        shots.map((shot) => window.pixels(shot, clip)),
      );
      const rows = new Set();
      const counts = {};
      for (let i = 0; i < a.length; i += 4) {
        const pair = [a, b].map((data) => [...data.slice(i, i + 3)]);
        if (pair[0].every((channel, j) => Math.abs(channel - pair[1][j]) < 16))
          continue;
        rows.add(Math.floor(i / 4 / clip.width));
        const key = JSON.stringify(pair);
        counts[key] = (counts[key] ?? 0) + 1;
      }
      return {
        rows: [...rows],
        colours: Object.entries(counts)
          .sort((p, q) => q[1] - p[1])
          .slice(0, 4)
          .map(([pair, count]) => [...JSON.parse(pair), count]),
      };
    },
    [clip, ...[shot, other].map((s) => s.toString("base64"))],
  );

// Today's underline on an enabled day in the month shown, at rest and hovered:
// what `changed` reads once the number has none, and the number's `text` colour
async function readUnderlines(page) {
  const underlines = {};
  for (const name of [
    "today",
    "today picked",
    "today of two picked",
    "a range from today",
    "a range over today",
    "a range to today",
  ]) {
    for (const hovered of [false, true]) {
      await page.evaluate((name) => window.show(name), name);
      const button = day(page, "11-19").locator("button");
      if (hovered) await button.hover();
      const shot = await page.screenshot();
      const text = await button.evaluate((element) =>
        getComputedStyle(element).color.match(/\d+/g).map(Number),
      );
      await button.evaluate((element) => {
        element.style.textDecoration = "none";
      });
      underlines[`${name}${hovered ? ", hovered" : ""}`] = {
        ...(await changed(shot, await boxOf(button), await page.screenshot())),
        text,
      };
      await page.mouse.move(0, 0);
    }
  }
  return underlines;
}

// The text colour of a disabled day, of a disabled today, and of a today that
// has focus as it's disabled, which keeps it as `aria-disabled`
async function readDisabled(page) {
  const colour = (date) =>
    day(page, date)
      .locator("button")
      .evaluate((element) => getComputedStyle(element).color);
  await page.evaluate(() => window.show("today disabled"));
  const disabled = {
    "a day": await colour("11-12"),
    today: await colour("11-19"),
  };
  await page.evaluate(() => window.show("today"));
  const button = day(page, "11-19").locator("button");
  await button.focus();
  await page.evaluate(() => window.update("today disabled"));
  assert.deepEqual(
    await button.evaluate((element) => [
      element === document.activeElement,
      element.disabled,
      element.ariaDisabled,
    ]),
    [true, false, "true"],
  );
  disabled["today, focused"] = await colour("11-19");
  return disabled;
}

test("every mark in the calendar shows, in light, dark and forced colours", () => {
  const missing = Object.entries(readings).flatMap(([name, { marks }]) => {
    assert.equal(Object.keys(marks).length, 25);
    return Object.keys(marks)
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

test("today is underlined in every mode, and the open caption toggle under forced colours only, even with all the page's text selected", () => {
  for (const [name, { selected }] of Object.entries(readings)) {
    assert.deepEqual(
      selected,
      {
        today: true,
        "the open month toggle": forced(name.slice(name.indexOf(": ") + 2)),
      },
      name,
    );
  }
});

test("today's underline is 2px, in the number's colour, at 3:1 or more against what's behind it, at rest and hovered", () => {
  const wrong = Object.entries(readings).flatMap(([name, { underlines }]) => {
    assert.equal(Object.keys(underlines).length, 12);
    return Object.entries(underlines)
      .filter(([, { rows, colours, text }]) => {
        const [line, behind] = colours[0] ?? [];
        return !(
          rows.length === 2 &&
          `${line}` === `${text}` &&
          contrast(line, behind) >= 3
        );
      })
      .map(([day, read]) => `${name}: ${day}: ${JSON.stringify(read)}`);
  });
  assert.ok(wrong.length === 0, wrong.join("\n"));
});

test("a disabled today has a disabled day's text colour, focused or not", () => {
  for (const [name, { disabled }] of Object.entries(readings)) {
    // Forced colours replace it with their own
    if (forced(name.slice(name.indexOf(": ") + 2))) continue;
    const { "a day": colour, ...today } = disabled;
    assert.deepEqual(today, { today: colour, "today, focused": colour }, name);
  }
});
