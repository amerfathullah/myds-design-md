// DataTable's pinned columns when they leave the others little room, in
// Chromium with real presses (#381, ADR-0022). They used to stay pinned
// however little they left: on a phone, the docs' own pinned table never
// showed the columns between them, and its widen button sat under the right
// pin or past the edge. Now, when they leave less than 100px, the right pins
// scroll with the table, and then the left ones, until there's room again.
//
// The page is data-table-pin-room.page.jsx: the React components themselves,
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
  new URL("./data-table-pin-room.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

let browser;
let css;
let script;
before(async () => {
  const [bundle, compiled] = await Promise.all([
    build({
      entryPoints: [pageSource],
      bundle: true,
      write: false,
      format: "iife",
      jsx: "automatic",
      nodePaths: [reactModules],
      // React's development build, so the test sees its warnings
      define: { ...registryDefine, "process.env.NODE_ENV": '"development"' },
      logLevel: "silent",
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

// Renders `scenario` in a window `width` px wide, and runs `use`. Nothing
// logs an error or a warning.
async function withPage(scenario, width, use, touch = false) {
  const context = await browser.newContext({
    viewport: { width, height: 700 },
    hasTouch: touch,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(
      `<!doctype html><html lang="ms"><head><style>${css}${still}</style></head><body class="bg-bg-white"><div id="root"></div><script>window.scenario=${JSON.stringify(scenario)}</script><script>${script}</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready.length === 1);
    await use(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

// For each header of the first table's last header row, by its label, the
// most of it that shows at once, in twentieths of its width, over every
// scroll position 8px apart
const mostShown = (page) =>
  page.evaluate(() => {
    const table = document.querySelector("table");
    const box = table.parentElement;
    const cells = [...table.tHead.rows].at(-1).cells;
    const most = {};
    for (let x = 0; x < box.scrollWidth - box.clientWidth + 8; x += 8) {
      box.scrollLeft = x;
      for (const cell of cells) {
        const { left, top, width, height } = cell.getBoundingClientRect();
        let shown = 0;
        for (let i = 0; i < 20; i++)
          if (
            cell.contains(
              document.elementFromPoint(
                left + (width * (i + 0.5)) / 20,
                top + height / 2,
              ),
            )
          )
            shown++;
        const label = cell.textContent.trim();
        most[label] = Math.max(most[label] ?? 0, shown);
      }
    }
    box.scrollLeft = 0;
    return most;
  });

// Which of the columns at the ends stick, in the table called `label`: each
// row's first and last cell stays where it is as the table scrolls
const pinned = (page, label = "Senarai pekerja") =>
  page.evaluate((label) => {
    const table = document.querySelector(`table[aria-label="${label}"]`);
    const box = table.parentElement;
    const at = () =>
      [...table.rows].map((row) =>
        [row.cells[0], [...row.cells].at(-1)].map(
          (cell) => cell.getBoundingClientRect().x,
        ),
      );
    const scrollLeft = box.scrollLeft;
    const end = box.scrollWidth - box.clientWidth;
    box.scrollLeft = 0;
    const start = at();
    box.scrollLeft = end;
    const ended = at();
    box.scrollLeft = scrollLeft;
    const sides = [0, 1].map((side) => {
      const stuck = start.map((row, i) => row[side] === ended[i][side]);
      if (stuck.every((is) => is === stuck[0])) return stuck[0];
      throw new Error(`the rows differ: ${stuck}`);
    });
    if (end < 1) throw new Error("the table doesn't scroll");
    return { left: sides[0], right: sides[1] };
  }, label);

// Two animation frames, for Table's ResizeObserver to follow a new width
const frames = (page) =>
  page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );

const widen = (page) =>
  page.getByRole("button", { name: "Widen Name", exact: true }).first();

// Whether `locator`'s element is on top at its centre
const onTop = (locator) =>
  locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return element.contains(
      document.elementFromPoint(x + width / 2, y + height / 2),
    );
  });

const press = async (page, locator, touch) => {
  const { x, y, width, height } = await locator.boundingBox();
  const at = [x + width / 2, y + height / 2];
  if (touch) await page.touchscreen.tap(...at);
  else await page.mouse.click(...at);
};

for (const [width, pins] of [
  [320, { left: false, right: false }],
  [390, { left: true, right: false }],
  [500, { left: true, right: false }],
  [600, { left: true, right: true }],
  [740, { left: true, right: true }],
])
  test(`at ${width}px, ${pins.left ? "Name is" : "nothing is"} pinned${pins.right ? ", and Action too" : ""}`, () =>
    withPage("docs", width, async (page) =>
      assert.deepEqual(await pinned(page), pins),
    ));

for (const width of [320, 390, 500])
  test(`at ${width}px, every column shows as the table scrolls`, () =>
    withPage("docs", width, async (page) => {
      const most = await mostShown(page);
      assert.deepEqual(Object.keys(most), [
        "Name",
        "Age",
        "Position",
        "Status",
        "Action",
      ]);
      for (const [label, shown] of Object.entries(most))
        assert.ok(shown >= 10, `${label}: ${shown} of 20 points`);
    }));

for (const touch of [false, true])
  test(`at 320 and 390px, ${touch ? "a tap" : "a click"} on the middle of Widen Name widens it`, async () => {
    for (const width of [320, 390])
      await withPage(
        "docs",
        width,
        async (page) => {
          await press(page, widen(page), touch);
          assert.equal(await widen(page).getAttribute("aria-pressed"), "true");
        },
        touch,
      );
  });

for (const how of ["mouse", "keyboard"])
  test(`a long name widened by ${how} at 768px keeps its button in view, and a click collapses it`, () =>
    withPage("long", 768, async (page) => {
      assert.deepEqual(await pinned(page), { left: true, right: true });
      if (how === "mouse") await press(page, widen(page));
      else {
        await widen(page).focus();
        await page.keyboard.press("Enter");
      }
      assert.equal(await widen(page).getAttribute("aria-pressed"), "true");
      assert.equal(await onTop(widen(page)), true);
      await press(page, widen(page));
      assert.equal(await widen(page).getAttribute("aria-pressed"), "false");
      assert.deepEqual(await pinned(page), { left: true, right: true });
    }));

test("the pins follow the window's width with no React render, and the page doesn't scroll to a focused control", () =>
  withPage("docs", 600, async (page) => {
    const edit = page.getByRole("button", { name: "Edit" }).first();
    await edit.focus();
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.setViewportSize({ width: 320, height: 700 });
    await frames(page);
    assert.equal(await page.evaluate(() => window.scrollY), 900);
    assert.deepEqual(await pinned(page), { left: false, right: false });
    // The table scrolled sideways to the button
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.equal(await onTop(edit), true);
    for (const [width, pins] of [
      [390, { left: true, right: false }],
      [600, { left: true, right: true }],
    ]) {
      await page.setViewportSize({ width, height: 700 });
      await frames(page);
      assert.deepEqual(await pinned(page), pins);
    }
  }));

test("a released column passes under a pinned one, and draws no edge shadow", () =>
  withPage("docs", 390, async (page) => {
    // Scrolled to the end, Action's cells reach under Name's
    const { name, covered, shadows } = await page.evaluate(() => {
      const box = document.querySelector("table").parentElement;
      const [, row] = document.querySelector("table").rows;
      const [name, , , , action] = row.cells;
      // Wide enough to reach under Name
      for (const cell of document.querySelectorAll("tr > :last-child"))
        cell.style.minWidth = "400px";
      box.scrollLeft = box.scrollWidth;
      const { left, right, top, height } = name.getBoundingClientRect();
      const covered = action.getBoundingClientRect().left < right;
      const at = document.elementFromPoint(
        (left + right) / 2,
        top + height / 2,
      );
      const width = (cell) => getComputedStyle(cell, "::before").width;
      return {
        name: name.contains(at),
        covered,
        shadows: [width(name), width(action)],
      };
    });
    assert.equal(covered, true);
    assert.equal(name, true);
    assert.deepEqual(shadows, ["4px", "0px"]);
  }));

test("the scroll padding covers only the columns still pinned", async () => {
  for (const [width, left, right] of [
    [320, "auto", "auto"],
    [390, "234px", "auto"],
    [600, "234px", "154px"],
  ])
    await withPage("docs", width, async (page) =>
      assert.deepEqual(
        await page.evaluate(() => {
          const style = getComputedStyle(
            document.querySelector("table").parentElement,
          );
          return [style.scrollPaddingLeft, style.scrollPaddingRight];
        }),
        [left, right],
        `${width}px`,
      ),
    );
});

test("group headers and footers let go with their columns", async () => {
  // `pinned` checks that every row, headers and footer too, does the same
  for (const [width, pins] of [
    [320, { left: false, right: false }],
    [390, { left: true, right: false }],
    [600, { left: true, right: true }],
  ])
    await withPage("groups", width, async (page) =>
      assert.deepEqual(await pinned(page), pins, `${width}px`),
    );
});

test("a DataTable inside a cell of another follows its own room", () =>
  withPage("nested", 320, async (page) => {
    assert.deepEqual(await pinned(page), { left: false, right: false });
    assert.deepEqual(await pinned(page, "Dalam"), { left: true, right: true });
  }));

test("cells an author makes sticky on a Table keep sticking", () =>
  withPage("plain", 390, async (page) => {
    const at = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("th")].map(
          (cell) => cell.getBoundingClientRect().x,
        ),
      );
    const [name, , action] = await at();
    await page.evaluate(() => {
      document.querySelector("table").parentElement.scrollLeft = 200;
    });
    const [nameAfter, , actionAfter] = await at();
    assert.deepEqual([nameAfter, actionAfter], [name, action]);
  }));
