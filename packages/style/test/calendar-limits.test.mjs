// DatePicker's and DateRangePicker's `minYear` and `maxYear` stop real keys,
// clicks and taps from picking a day past them, in Chromium, in the desktop
// popover and the mobile dialog (#373). The first and last months' grids show
// those days, disabled. The unit tests check more cases in happy-dom.
//
// The page is calendar-limits.page.jsx: the React components themselves,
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
  new URL("./calendar-limits.page.jsx", import.meta.url),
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

const desktop = { viewport: { width: 1024, height: 768 } };
const mobile = { viewport: { width: 390, height: 844 }, hasTouch: true };

// Renders the page with `given` as its globals, opens calendar number `index`
// and runs `use` on the page. Nothing logs an error or a warning.
async function withCalendar(given, index, options, use) {
  const context = await browser.newContext(options);
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(
      `<!doctype html><html lang="en"><head><style>${css}${still}</style></head><body class="bg-bg-white"><div id="root"></div><script>Object.assign(window, ${JSON.stringify(given)})</script><script>${script}</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready.length === 1);
    await page.locator("button[aria-haspopup]:visible").nth(index).click();
    await page.waitForFunction(() =>
      document.activeElement.closest("[data-day]"),
    );
    await use(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const day = (page, iso) => page.locator(`[data-day="${iso}"] button`);
const focusedDay = (page) =>
  page.evaluate(
    () => document.activeElement.closest("[data-day]")?.dataset.day,
  );
const stored = (page) => page.locator("output").textContent();

const first = [2020, 0, 1];
const last = [2030, 11, 31];

for (const [name, given, index, inside, outside, keys, kept] of [
  [
    "DatePicker at `maxYear`",
    { value: last },
    0,
    "2030-12-31",
    "2031-01-01",
    ["ArrowRight", "ArrowDown", "PageDown", "Shift+PageDown"],
    "2030-12-31",
  ],
  [
    "DatePicker at `minYear`",
    { value: first },
    0,
    "2020-01-01",
    "2019-12-31",
    ["ArrowLeft", "ArrowUp", "PageUp", "Shift+PageUp"],
    "2020-01-01",
  ],
  [
    "DateRangePicker's To calendar at `maxYear`",
    { range: { from: first, to: last } },
    1,
    "2030-12-31",
    "2031-01-01",
    ["ArrowRight", "PageDown"],
    "2020-01-01 to 2030-12-31",
  ],
  [
    "DateRangePicker's From calendar at `minYear`",
    { range: { from: first, to: last } },
    0,
    "2020-01-01",
    "2019-12-31",
    ["ArrowLeft", "PageUp"],
    "2020-01-01 to 2030-12-31",
  ],
])
  for (const [where, options] of [
    ["popover", desktop],
    ["mobile dialog", mobile],
  ])
    test(`${name}, in the ${where}: keys stay on the last day inside, and a press on the day outside picks nothing`, () =>
      withCalendar(given, index, options, async (page) => {
        assert.equal(await focusedDay(page), inside);
        for (const key of keys) {
          await page.keyboard.press(key);
          assert.equal(await focusedDay(page), inside, key);
        }

        // Shown, as other disabled days are. `force` presses a disabled one.
        const beyond = day(page, outside);
        assert.equal(await beyond.isVisible(), true);
        assert.equal(await beyond.isDisabled(), true);
        if (options.hasTouch) await beyond.tap({ force: true });
        else await beyond.click({ force: true });
        assert.equal(await stored(page), kept);
        assert.equal(await page.getByRole("dialog").count(), 1);

        await day(page, inside).press("Enter");
        await page.getByRole("dialog").waitFor({ state: "detached" });
        assert.equal(await stored(page), kept);
      }));

test("a day past `maxYear` looks as another disabled day does", () =>
  withCalendar(
    { range: { from: [2030, 11, 30], to: last } },
    1,
    desktop,
    async (page) => {
      const look = (iso) =>
        day(page, iso).evaluate((el) => {
          const { color, backgroundColor, cursor } = getComputedStyle(el);
          return { color, backgroundColor, cursor };
        });
      // The To calendar disables the days before `from`
      assert.equal(await day(page, "2030-12-10").isDisabled(), true);
      assert.deepEqual(await look("2031-01-01"), await look("2030-12-10"));
    },
  ));

test("with a value past `maxYear`, the calendar opens on the last month inside, and the value stays", () =>
  withCalendar({ value: [2031, 5, 5] }, 0, desktop, async (page) => {
    assert.match(await focusedDay(page), /^2030-12-/);
    await page.keyboard.press("Escape");
    assert.equal(await stored(page), "2031-06-05");
  }));
