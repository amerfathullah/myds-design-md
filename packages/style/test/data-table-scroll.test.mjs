// Keyboard focus, `focus()` and `scrollIntoView()` inside a Table's scroll
// box, in Chromium. The box is padded by its sticky header's height and its
// pinned columns' widths (#287), so a control or cell that focus or script
// scrolls into view stops clear of them rather than under them (WCAG 2.2 SC
// 2.4.11, failure F110).
//
// - Shift+Tab up through a height-limited DataTable, one with a grouped
//   header, and a plain Table whose header labels wrap: no stop is entirely
//   hidden, and no body control has its top side under the header.
// - Tab and Shift+Tab across a narrow pinned DataTable: no stop is entirely
//   hidden, and every stop's centre shows.
// - `scrollIntoView()` on a row's cell puts it below the header, and
//   `focus()` on a cell under the header scrolls it clear.
// - The padding follows the header's and the pinned columns' rendered sizes,
//   and `scroll-p-0` turns it off.
//
// The page is data-table-scroll.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./data-table-scroll.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

let browser;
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
});
after(() => browser?.close());

// Opens the page, 1100px wide, in `theme` ("light" or "dark") or forced
// colours, and runs `use` on it once React has rendered it. Nothing logs an
// error.
async function withPage(use, { theme = "light", forcedColors = "none" } = {}) {
  const context = await browser.newContext({
    viewport: { width: 1100, height: 900 },
    forcedColors,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(html);
    await page.waitForFunction(() => window.ready.length === 1);
    if (theme === "dark")
      await page.evaluate(() => document.documentElement.classList.add("dark"));
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// The looks the walks run in, as withPage's options
const looks = {
  light: {},
  dark: { theme: "dark" },
  forced: { forcedColors: "active" },
};

// Runs in the page: the focused control in the table `[data-test=<id>]`, or
// null once focus has left the table. For a control:
// - `name`: its accessible name, or its text;
// - `shown`: at how many of a 5×5 grid of points across it the hit test lands
//   on it or inside it;
// - `centre`: whether the hit test at its centre does;
// - `topInHeader`: for a body control, whether a point 1.5px above its top
//   side, at a quarter, half or three quarters of its width, lands in the
//   `<thead>`, which would cover that side of its focus ring;
// - `straddle`: whether what covers its centre is a pinned cell of another
//   column whose inner edge the control crosses, so it is partly in view
//   beside the pinned column.
function readStop(id) {
  const control = document.activeElement;
  const table = document.querySelector(`[data-test=${id}] table`);
  if (!table?.contains(control)) return null;
  const rect = control.getBoundingClientRect();
  const hits = (x, y) => control.contains(document.elementFromPoint(x, y));
  let shown = 0;
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++)
      if (
        hits(
          rect.left + (rect.width * (i + 0.5)) / 5,
          rect.top + (rect.height * (j + 0.5)) / 5,
        )
      )
        shown++;
  const thead = table.querySelector("thead");
  const topInHeader =
    !thead.contains(control) &&
    [0.25, 0.5, 0.75].some((at) =>
      thead.contains(
        document.elementFromPoint(rect.left + rect.width * at, rect.top - 1.5),
      ),
    );
  const centre = [(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2];
  const pinned = document
    .elementFromPoint(...centre)
    ?.closest("[data-pinned=left], [data-pinned=right]");
  const edge = pinned?.getBoundingClientRect();
  const straddle =
    !!edge &&
    !pinned.contains(control) &&
    (pinned.dataset.pinned === "left"
      ? rect.left < edge.right && rect.right > edge.right
      : rect.left < edge.left && rect.right > edge.left);
  return {
    name:
      control.getAttribute("aria-label") || control.textContent.trim() || "",
    shown,
    centre: hits(...centre),
    topInHeader,
    straddle,
  };
}

// Scrolls the table `id`'s box to `to`: "top", "end" (its bottom), or
// "bottom-right"
const scrollBox = (page, id, to) =>
  page.evaluate(
    ([id, to]) => {
      const box = document.querySelector(
        `[data-test=${id}] table`,
      ).parentElement;
      box.scrollTo({
        top: to === "top" ? 0 : box.scrollHeight,
        left: to === "bottom-right" ? box.scrollWidth : 0,
        behavior: "instant",
      });
    },
    [id, to],
  );

// Walks keyboard focus through the table `id`: "down" focuses the button
// before it and presses Tab, "up" focuses the one after it and presses
// Shift+Tab, until focus leaves the table. Returns each stop, read by
// readStop. The table and its two buttons are scrolled into the middle of
// the window first, so only the table's own scroll box decides what shows.
async function walk(page, id, direction) {
  await page.evaluate((id) => {
    document
      .querySelector(`[data-test=${id}]`)
      .scrollIntoView({ block: "center", behavior: "instant" });
  }, id);
  const start = direction === "down" ? `Before ${id}` : `After ${id}`;
  await page.getByRole("button", { name: start, exact: true }).focus();
  const key = direction === "down" ? "Tab" : "Shift+Tab";
  const stops = [];
  for (let presses = 0; presses < 200; presses++) {
    await page.keyboard.press(key);
    const stop = await page.evaluate(readStop, id);
    if (!stop) return stops;
    stops.push(stop);
  }
  throw new Error(`focus never left the table ${id}`);
}

// The stops whose control is entirely hidden, by name
const hidden = (stops) => stops.filter((s) => s.shown === 0).map((s) => s.name);

test("Shift+Tab up a height-limited DataTable, a grouped one, and a Table whose labels wrap stops on no entirely hidden control, and on no body control under the header, in light, dark and forced colours", async () => {
  const actual = {};
  const expected = {};
  for (const [look, options] of Object.entries(looks))
    await withPage(async (page) => {
      for (const id of ["checkbox", "grouped", "wrapped"]) {
        await scrollBox(page, id, "end");
        const stops = await walk(page, id, "up");
        const key = `${look}, ${id}`;
        actual[key] = {
          walked: stops.length > 20,
          hidden: hidden(stops),
          topInHeader: stops.filter((s) => s.topInHeader).map((s) => s.name),
        };
        expected[key] = { walked: true, hidden: [], topInHeader: [] };
      }
    }, options);
  assert.deepEqual(actual, expected);
});

// A control can straddle a pinned column's inner edge and keep its centre
// covered with the padding too: Chromium doesn't scroll sideways for a
// control that is partly in view (#287's "Limits", a trade-off accepted at
// triage). Which stops do depends on the rendered widths. Locally (Chromium
// 158), Tab down left the first row's Profile link half under the left-pinned
// columns after the header's last control slid the box right; in CI, Shift+Tab
// also left the last row's Message button half under the right-pinned
// Action. So a covered centre is allowed only where a pinned cell that the
// control crosses covers it, at most twice per walk, and no stop is hidden.
const maxStraddles = 2;

test("Tab down and Shift+Tab up across a narrow pinned DataTable stop on no hidden control, and every stop's centre shows unless it straddles a pinned column's edge, in light, dark and forced colours", async () => {
  const actual = {};
  const expected = {};
  for (const [look, options] of Object.entries(looks))
    await withPage(async (page) => {
      for (const [direction, from] of [
        ["down", "top"],
        ["up", "bottom-right"],
      ]) {
        await scrollBox(page, "pinned", from);
        const stops = await walk(page, "pinned", direction);
        const covered = stops.filter((s) => !s.centre);
        const key = `${look}, ${direction}`;
        actual[key] = {
          stops: stops.length,
          hidden: hidden(stops),
          centreCovered: covered.filter((s) => !s.straddle).map((s) => s.name),
          fewStraddles: covered.length <= maxStraddles,
          topInHeader: stops.filter((s) => s.topInHeader).map((s) => s.name),
        };
        expected[key] = {
          stops: 62,
          hidden: [],
          centreCovered: [],
          fewStraddles: true,
          topInHeader: [],
        };
      }
    }, options);
  assert.deepEqual(actual, expected);
});

test("scrollIntoView() on the 8th row's cell puts its top at or below the header's bottom", async () => {
  const actual = await withPage((page) =>
    page.evaluate(() =>
      ["checkbox", "grouped", "wrapped", "pinned"].map((id) => {
        const table = document.querySelector(`[data-test=${id}] table`);
        table.parentElement.scrollTo({ top: 0, behavior: "instant" });
        const cell = table.querySelectorAll("tbody tr")[7].lastElementChild;
        cell.scrollIntoView({ behavior: "instant" });
        const headerBottom = table
          .querySelector("thead")
          .getBoundingClientRect().bottom;
        return `${id}: ${cell.getBoundingClientRect().top >= headerBottom - 0.5}`;
      }),
    ),
  );
  assert.deepEqual(actual, [
    "checkbox: true",
    "grouped: true",
    "wrapped: true",
    "pinned: true",
  ]);
});

test("focus() on a Table's cell that sits under the header scrolls it clear of the header", async () => {
  const actual = await withPage((page) =>
    page.evaluate(() => {
      const table = document.querySelector("[data-test=wrapped] table");
      const box = table.parentElement;
      const row = table.querySelectorAll("tbody tr")[4];
      // The row's top at the box's top, so the whole row is under the header
      box.scrollTo({
        top:
          row.getBoundingClientRect().top -
          box.getBoundingClientRect().top +
          box.scrollTop,
        behavior: "instant",
      });
      const header = table.querySelector("thead").getBoundingClientRect();
      const cell = row.firstElementChild;
      const before = cell.getBoundingClientRect();
      cell.focus();
      const after = cell.getBoundingClientRect();
      return {
        underHeaderBefore: before.bottom <= header.bottom,
        focused: document.activeElement === cell,
        clearAfter: after.top >= header.bottom - 0.5,
      };
    }),
  );
  assert.deepEqual(actual, {
    underHeaderBefore: true,
    focused: true,
    clearAfter: true,
  });
});

// Runs in the page: the table `[data-test=<id>]`'s scroll box's computed
// scroll padding, and the sizes it should follow: the header's height, and
// how far the left- and right-pinned header cells reach in from each side of
// the box's scrollport
function readPadding(id) {
  const table = document.querySelector(`[data-test=${id}] table`);
  const box = table.parentElement;
  const style = getComputedStyle(box);
  const header = table.querySelector("thead").getBoundingClientRect();
  const port = box.getBoundingClientRect().left + box.clientLeft;
  const cells = [...table.querySelectorAll("thead tr:last-child > th")];
  const reach = (side) =>
    Math.max(
      0,
      ...cells
        .filter((cell) => cell.dataset.pinned === side)
        .map((cell) => {
          const rect = cell.getBoundingClientRect();
          return side === "left"
            ? rect.right - port
            : port + box.clientWidth - rect.left;
        }),
    );
  return {
    padding: [
      style.scrollPaddingTop,
      style.scrollPaddingRight,
      style.scrollPaddingBottom,
      style.scrollPaddingLeft,
    ],
    header: header.height,
    left: reach("left"),
    right: reach("right"),
  };
}

// Whether `read`'s scroll padding is, on each side, what a header
// `read.header` px high and pinned columns reaching `read.left` and
// `read.right` px in call for: each 4px more, to within half a pixel, and
// 4px at the bottom. A side with no pinned columns is `auto`. Returns the
// sides that aren't.
function wrongSides({ padding, header, left, right }) {
  const [top, end, bottom, start] = padding;
  const near = (value, n) => Math.abs(parseFloat(value) - n) < 0.5;
  const wrong = [];
  if (!near(top, header + 4)) wrong.push(`top ${top}, header ${header}`);
  if (right ? !near(end, right + 4) : end !== "auto")
    wrong.push(`right ${end}, pins ${right}`);
  if (bottom !== "4px") wrong.push(`bottom ${bottom}`);
  if (left ? !near(start, left + 4) : start !== "auto")
    wrong.push(`left ${start}, pins ${left}`);
  return wrong;
}

test("the scroll padding follows the header's height and the pinned columns' widths, also after a pinned column is widened", async () => {
  const actual = {};
  const expected = {};
  const reads = {};
  await withPage(async (page) => {
    for (const id of ["checkbox", "grouped", "wrapped", "pinned"]) {
      reads[id] = await page.evaluate(readPadding, id);
      actual[id] = wrongSides(reads[id]);
      expected[id] = [];
    }
    // Widening Name, which is pinned and truncated, widens the left padding
    // with it
    const before = await page.evaluate(readPadding, "widen");
    await page
      .locator("[data-test=widen] thead")
      .getByRole("button", { name: "Widen Name", exact: true })
      .click();
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const widened = await page.evaluate(readPadding, "widen");
    actual["widen, before and after Name is widened"] = {
      wrongSides: [...wrongSides(before), ...wrongSides(widened)],
      wider: widened.left > before.left + 10,
    };
    expected["widen, before and after Name is widened"] = {
      wrongSides: [],
      wider: true,
    };
  });
  assert.deepEqual(actual, expected);
  // The header is taller where it is grouped, or where its labels wrap (a
  // one-line plain header is 42px), and only the pinned table pads its sides
  assert.ok(
    reads.grouped.header > reads.checkbox.header + 30 &&
      reads.wrapped.header > 50 &&
      reads.pinned.left > 0 &&
      reads.pinned.right > 0,
    JSON.stringify(reads),
  );
});
