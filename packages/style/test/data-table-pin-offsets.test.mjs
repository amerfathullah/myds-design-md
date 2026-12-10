// Where DataTable's pinned columns stick, in Chromium (#288). Each pinned
// column sticks at the widths that the pinned columns before it (left) or
// after it (right) render, which Table measures in its header's last row,
// not at their summed TanStack sizes. So neighbouring pinned columns on one
// side touch at every scroll position: neither covers the end of the other,
// with its header's buttons, nor leaves a gap that unpinned content scrolls
// through. The offsets follow a width change with no React render too, and
// Table's scroll padding (#287) reaches as far as the pins do.
//
// The page is data-table-pin-offsets.page.jsx: the React components
// themselves, bundled with esbuild, on the stylesheet the Tailwind import
// compiles for full.css's sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./data-table-pin-offsets.page.jsx", import.meta.url),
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

// Runs in the page: in the table `table`'s header's last row and its first
// body row, each pair of neighbouring cells pinned to the same side, as
// "<row> <side> <first>|<second>", and the gap between them in px, negative
// where they overlap. A pair is named by its columns' headers.
function readNeighbours(table) {
  const root = document.querySelector(`[data-test=${table}] table`);
  const headers = [...root.querySelector("thead").lastElementChild.children];
  const rows = {
    header: headers,
    body: [...root.querySelector("tbody").firstElementChild.children],
  };
  const pairs = {};
  for (const [row, cells] of Object.entries(rows))
    for (const side of ["left", "right"]) {
      const pinned = cells.filter((cell) => cell.dataset.pinned === side);
      for (let i = 1; i < pinned.length; i++) {
        const [a, b] = [pinned[i - 1], pinned[i]];
        const name = (cell) => headers[cells.indexOf(cell)].textContent.trim();
        const gap =
          b.getBoundingClientRect().left - a.getBoundingClientRect().right;
        pairs[`${row} ${side} ${name(a) || "select"}|${name(b)}`] =
          Math.round(gap * 100) / 100;
      }
    }
  return pairs;
}

// The pairs in `pairs` that overlap or leave a gap of more than 0.5px
const apart = (pairs) =>
  Object.fromEntries(
    Object.entries(pairs).filter(([, gap]) => Math.abs(gap) > 0.5),
  );

// The widen button of the column headed `name` in the table `table`
const widenButton = (page, table, name) =>
  page
    .locator(`[data-test=${table}] thead`)
    .getByRole("button", { name: `Widen ${name}`, exact: true });

// Clicks the middle of `locator` with the mouse
async function clickMiddle(page, locator) {
  const box = await locator.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await frames(page);
}

// The three tables the brief measures, and how to put each in its state
const tables = {
  "left-two": async () => {},
  "right-two": async () => {},
  widened: async (page) => {
    await scrollTable(page, "widened", 0);
    await widenButton(page, "widened", "Name").click();
    await frames(page);
  },
};

test("neighbouring pinned cells on one side touch, in the header and the body, at rest, scrolled 100px and at the end", async () => {
  const actual = {};
  await withPage(async (page) => {
    for (const [table, prepare] of Object.entries(tables)) {
      await prepare(page);
      for (const left of [0, 100, "end"]) {
        await scrollTable(page, table, left);
        const pairs = await page.evaluate(readNeighbours, table);
        // Every table has at least one pair in each row
        assert.ok(Object.keys(pairs).length >= 2, `${table}: ${pairs}`);
        actual[`${table} at ${left}`] = apart(pairs);
      }
    }
  });
  assert.deepEqual(
    actual,
    Object.fromEntries(Object.keys(actual).map((key) => [key, {}])),
  );
});

// Runs in the page: each control in the table `table`'s pinned header cells
// whose middle shows something other than the control or what's inside it,
// named by its accessible name, with what shows there
function readCoveredControls(table) {
  const root = document.querySelector(`[data-test=${table}] table`);
  const cells = [
    ...root.querySelector("thead").lastElementChild.children,
  ].filter((cell) => ["left", "right"].includes(cell.dataset.pinned));
  const covered = {};
  for (const control of cells.flatMap((cell) => [
    ...cell.querySelectorAll("button, [role=checkbox]"),
  ])) {
    const rect = control.getBoundingClientRect();
    const hit = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    if (!control.contains(hit))
      covered[control.getAttribute("aria-label") ?? control.textContent] =
        hit?.closest("th")?.textContent.trim() ?? hit?.tagName;
  }
  return covered;
}

test("the middle of each control in a pinned header cell shows that control, at rest, scrolled 100px and at the end", async () => {
  const actual = {};
  await withPage(async (page) => {
    for (const [table, prepare] of Object.entries(tables)) {
      await prepare(page);
      for (const left of [0, 100, "end"]) {
        await scrollTable(page, table, left);
        actual[`${table} at ${left}`] = await page.evaluate(
          readCoveredControls,
          table,
        );
      }
    }
  });
  assert.deepEqual(
    actual,
    Object.fromEntries(Object.keys(actual).map((key) => [key, {}])),
  );
});

// Runs in the page: in the table `table`'s header, the resolved `left` of the
// cell headed `stuck`, and the rendered width of the one headed `before`
function readOffset({ table, stuck, before }) {
  const headers = [
    ...document.querySelector(`[data-test=${table}] thead`).lastElementChild
      .children,
  ];
  const cell = (name) =>
    headers.find((header) => header.textContent.trim() === name);
  return {
    left:
      Math.round(parseFloat(getComputedStyle(cell(stuck)).left) * 100) / 100,
    width: Math.round(cell(before).getBoundingClientRect().width * 100) / 100,
  };
}

test("scrolled 100px, a click on Widen Name widens it, and Age then sticks at Name's new width; a second click collapses it, and Age follows", async () => {
  await withPage(async (page) => {
    const offset = () =>
      page.evaluate(readOffset, {
        table: "left-two",
        stuck: "Age",
        before: "Name",
      });
    await scrollTable(page, "left-two", 100);
    const collapsed = await offset();
    assert.equal(collapsed.left, collapsed.width);
    const button = widenButton(page, "left-two", "Name");
    await clickMiddle(page, button);
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    const widened = await offset();
    assert.ok(widened.width > collapsed.width, JSON.stringify(widened));
    assert.equal(widened.left, widened.width);
    assert.deepEqual(
      apart(await page.evaluate(readNeighbours, "left-two")),
      {},
    );
    await clickMiddle(page, button);
    assert.equal(await button.getAttribute("aria-pressed"), "false");
    assert.deepEqual(await offset(), collapsed);
  });
});

test("at rest, a click on Sort by Position, pinned on the right next to Name, sorts by Position", async () => {
  await withPage(async (page) => {
    await scrollTable(page, "right-two", 0);
    const thead = page.locator("[data-test=right-two] thead");
    await clickMiddle(
      page,
      thead.getByRole("button", { name: "Sort by Position", exact: true }),
    );
    assert.equal(
      await thead
        .locator("th", { hasText: "Position" })
        .getAttribute("aria-sort"),
      "ascending",
    );
  });
});

test("with the selection column and Name pinned on the right, a click on row 1's checkbox selects the row", async () => {
  await withPage(async (page) => {
    await scrollTable(page, "checkbox-right", 0);
    const checkbox = page
      .locator("[data-test=checkbox-right] tbody")
      .getByRole("checkbox", { name: "Select row 1", exact: true });
    await clickMiddle(page, checkbox);
    assert.equal(await checkbox.getAttribute("aria-checked"), "true");
  });
});

// Runs in the page: the table `table`'s `--table-pin-left`, and how far its
// left-pinned header cells reach: each one's resolved offset plus its
// rendered width, the furthest of them. Also the rendered width of the cell
// headed `name`.
function readReach({ table, name }) {
  const root = document.querySelector(`[data-test=${table}] table`);
  const headers = [...root.querySelector("thead").lastElementChild.children];
  const round = (value) => Math.round(value * 100) / 100;
  const reach = Math.max(
    ...headers
      .filter((cell) => cell.dataset.pinned === "left")
      .map(
        (cell) =>
          parseFloat(getComputedStyle(cell).left) +
          cell.getBoundingClientRect().width,
      ),
  );
  return {
    padding: round(
      parseFloat(root.parentElement.style.getPropertyValue("--table-pin-left")),
    ),
    reach: round(reach),
    width: round(
      headers
        .find((cell) => cell.textContent.trim() === name)
        .getBoundingClientRect().width,
    ),
  };
}

test("with Name widened, resizing the window 1280 → 700 → 1280px with no React render keeps the pinned cells touching, and the scroll padding as far as they reach", async () => {
  await withPage(async (page) => {
    await scrollTable(page, "left-two", 0);
    await widenButton(page, "left-two", "Name").click();
    await frames(page);
    const widths = [];
    for (const width of [1280, 700, 1280]) {
      await page.setViewportSize({ width, height: 1000 });
      await frames(page);
      await scrollTable(page, "left-two", 100);
      const {
        padding,
        reach,
        width: nameWidth,
      } = await page.evaluate(readReach, { table: "left-two", name: "Name" });
      widths.push(nameWidth);
      assert.equal(padding, reach, `at ${width}px`);
      assert.deepEqual(
        apart(await page.evaluate(readNeighbours, "left-two")),
        {},
        `at ${width}px`,
      );
      await scrollTable(page, "left-two", 0);
    }
    // Below `md:` the widened Name wraps, so it renders narrower
    assert.ok(widths[1] < widths[0], JSON.stringify(widths));
    assert.equal(widths[2], widths[0]);
  });
});
