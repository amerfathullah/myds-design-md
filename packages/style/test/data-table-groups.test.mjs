// A grouped DataTable's group rows with pinned columns, in Chromium (#296).
// Each header and footer row is built per pinned region, so a group whose
// columns are pinned and unpinned splits at the pinned edge, and each part
// sticks with its own columns. Across the box, at rest, scrolled 100px and at
// the end, the group-row cell on top always heads the column on top under
// it, in a two-level header, a three-level header and the footer's group
// row. A group's own tooltip trigger renders once, Tab stops on it once, and
// no other group-row cell covers it.
//
// The page is data-table-groups.page.jsx: the React components themselves,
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
  new URL("./data-table-groups.page.jsx", import.meta.url),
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

// Opens the page 1280px wide and runs `use` on it once React has rendered it.
// Nothing logs an error or a warning.
async function withPage(use) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 1000 },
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
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// Waits for two frames, so a resize observer has run and its result painted
const frames = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

// Brings the table `table` to the middle of the window, scrolls its box
// sideways to `left` ("end" for as far as it goes), and waits for it to show
async function scrollTable(page, table, left) {
  await page.evaluate(
    ({ table, left }) => {
      const box = document.querySelector(
        `[data-test=${table}] table`,
      ).parentElement;
      box.scrollIntoView({ block: "center", behavior: "instant" });
      box.scrollLeft = left === "end" ? box.scrollWidth : left;
    },
    { table, left },
  );
  await frames(page);
}

// Runs in the page: for the table `table`, each header and footer row but the
// header's last, by its section and place, mapped to how many px of the box's
// width, sampled every 2px, show a cell of that row on top that doesn't head
// the cell of the header's last row on top under it. Points within 1.5px of
// either cell's edge are skipped. Also the box's scroll range, so the caller
// knows it scrolls.
function readMismatch(table) {
  const root = document.querySelector(`[data-test=${table}] table`);
  const view = root.parentElement;
  const box = view.getBoundingClientRect();
  const headRows = [...root.tHead.rows];
  const leafRow = headRows[headRows.length - 1];
  const rows = {
    ...Object.fromEntries(
      headRows.slice(0, -1).map((row, index) => [`thead ${index}`, row]),
    ),
    ...Object.fromEntries(
      [...(root.tFoot?.rows ?? [])].map((row, index) => [
        `tfoot ${index}`,
        row,
      ]),
    ),
  };
  // Each cell of `row` mapped to the first and last leaf columns it spans
  const spans = (row) => {
    let column = 0;
    return new Map(
      [...row.cells].map((cell) => {
        const span = [column, column + cell.colSpan - 1];
        column += cell.colSpan;
        return [cell, span];
      }),
    );
  };
  const middle = (element) => {
    const rect = element.getBoundingClientRect();
    return rect.top + rect.height / 2;
  };
  const nearEdge = (element, x) => {
    const rect = element.getBoundingClientRect();
    return Math.abs(x - rect.left) < 1.5 || Math.abs(x - rect.right) < 1.5;
  };
  const leaves = spans(leafRow);
  const leafY = middle(leafRow);
  const result = {};
  for (const [name, row] of Object.entries(rows)) {
    const cells = spans(row);
    const y = middle(row);
    let mismatch = 0;
    for (let x = box.left + 1; x < box.left + view.clientWidth - 1; x += 2) {
      const cell = document.elementFromPoint(x, y)?.closest("th, td");
      const leaf = document.elementFromPoint(x, leafY)?.closest("th");
      if (!cells.has(cell) || !leaves.has(leaf)) {
        mismatch += 2;
        continue;
      }
      if (nearEdge(cell, x) || nearEdge(leaf, x)) continue;
      const [first, last] = cells.get(cell);
      const [column] = leaves.get(leaf);
      if (column < first || column > last) mismatch += 2;
    }
    result[name] = mismatch;
  }
  return { mismatch: result, range: view.scrollWidth - view.clientWidth };
}

test("the group-row cell on top heads the column on top under it, across a 600px box at rest, scrolled 100px and at the end, in a two- and three-level header and a footer", async () => {
  const actual = {};
  const expected = {};
  await withPage(async (page) => {
    for (const table of [
      "two-level",
      "three-level",
      "three-level-split",
      "footer",
    ]) {
      for (const left of [0, 100, "end"]) {
        await scrollTable(page, table, left);
        const { mismatch, range } = await page.evaluate(readMismatch, table);
        // The table is wider than its box, so it scrolls past 100px
        assert.ok(range > 100, `${table}: scrolls ${range}px`);
        actual[`${table} at ${left}`] = mismatch;
        expected[`${table} at ${left}`] = Object.fromEntries(
          Object.keys(mismatch).map((row) => [row, 0]),
        );
      }
    }
  });
  // Each table has a group row to check, and the footer its footer rows
  assert.deepEqual(Object.keys(actual["two-level at 0"]), ["thead 0"]);
  assert.deepEqual(Object.keys(actual["three-level at 0"]), [
    "thead 0",
    "thead 1",
  ]);
  assert.deepEqual(Object.keys(actual["three-level-split at 0"]), [
    "thead 0",
    "thead 1",
  ]);
  assert.deepEqual(Object.keys(actual["footer at 0"]), [
    "thead 0",
    "tfoot 0",
    "tfoot 1",
  ]);
  assert.deepEqual(actual, expected);
});

// Focuses the button before the table `table` and presses Tab until focus
// leaves the table. Returns the accessible name of each control focus stopped
// on, in order, and runs `atEach` on the page at each stop.
async function tabThrough(page, table, atEach = async () => {}) {
  await page.locator(`[data-test=${table}-before]`).focus();
  const stops = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    await frames(page);
    const name = await page.evaluate((table) => {
      const focused = document.activeElement;
      if (!focused.closest(`[data-test=${table}]`)) return null;
      return focused.getAttribute("aria-label") ?? focused.textContent.trim();
    }, table);
    if (name === null) return stops;
    stops.push(name);
    await atEach(name);
  }
  throw new Error(`${table}: focus never left the table`);
}

// Runs in the page: of 5×5 points across the focused control, each one where
// the control doesn't show, as "x,y: <what shows there>"
function readFocusedCover() {
  const control = document.activeElement;
  const rect = control.getBoundingClientRect();
  const covered = [];
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const x = rect.left + (rect.width * (i + 0.5)) / 5;
      const y = rect.top + (rect.height * (j + 0.5)) / 5;
      const hit = document.elementFromPoint(x, y);
      if (!control.contains(hit))
        covered.push(
          `${i},${j}: ${hit?.closest("th")?.textContent.trim() ?? hit?.tagName}`,
        );
    }
  return covered;
}

test("a tooltip trigger on a group that pinning splits renders once, and Tab stops on it once", async () => {
  await withPage(async (page) => {
    await scrollTable(page, "split-tooltip", 0);
    const parts = await page
      .locator("[data-test=split-tooltip] thead tr")
      .first()
      .locator("th")
      .evaluateAll((cells) =>
        cells.map((cell) => [
          cell.textContent.trim(),
          cell.dataset.pinned,
          cell.querySelectorAll("button").length,
        ]),
      );
    assert.deepEqual(parts, [
      ["Employee", "left", 1],
      ["Employee", "false", 0],
      ["Application", "false", 0],
      ["Employee", "right", 0],
    ]);
    const stops = await tabThrough(page, "split-tooltip");
    assert.equal(stops.filter((name) => name === "Tooltip").length, 1);
  });
});

test("a group's tooltip trigger shows at its centre at the end of the scroll, and no other cell covers it once Tab focuses it", async () => {
  await withPage(async (page) => {
    await scrollTable(page, "group-tooltip", "end");
    const trigger = page
      .locator("[data-test=group-tooltip] thead")
      .getByRole("button", { name: "Tooltip", exact: true });
    assert.equal(await trigger.count(), 1);
    const onTop = await trigger.evaluate((control) => {
      const rect = control.getBoundingClientRect();
      return control.contains(
        document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        ),
      );
    });
    assert.ok(onTop, "the trigger shows at its centre");
    await scrollTable(page, "group-tooltip", 0);
    const covers = [];
    const stops = await tabThrough(page, "group-tooltip", async (name) => {
      if (name === "Tooltip")
        covers.push(await page.evaluate(readFocusedCover));
    });
    assert.equal(stops.filter((name) => name === "Tooltip").length, 1);
    assert.deepEqual(covers, [[]]);
  });
});
