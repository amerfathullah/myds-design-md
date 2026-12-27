// Below `lg:`, the date pickers' calendars open in a dialog that ends with a
// Close button, a touch user's only visible way out without a pick (#485). In
// Chromium, with real taps and keys: the button closes each dialog, returns
// focus to its trigger and picks nothing. The dialog is never taller than the
// window. On a short one, as on a phone held sideways or at 400% zoom, the
// calendar scrolls and the button stays in view: the day that takes focus at
// open, the days the arrow keys reach, and every button in each of the
// calendar's views can be seen whole, without scrolling the page.
//
// The page is calendar-dialog.page.jsx: the React components themselves,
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
  new URL("./calendar-dialog.page.jsx", import.meta.url),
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

const dialog = (page) => page.getByRole("dialog");
const close = (page) =>
  dialog(page).getByRole("button", { name: "Close", exact: true });

// Opens the calendar of trigger number `index` with a tap, in a window of
// `width` by `height`, and runs `use` on the page and that trigger. Nothing
// logs an error or a warning.
async function withCalendar([width, height], index, use) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: true,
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
      `<!doctype html><html lang="en"><head><style>${css}${still}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready.length === 1);
    const trigger = page.locator("button[aria-haspopup]:visible").nth(index);
    await trigger.tap();
    await page.waitForFunction(() =>
      document.activeElement.closest("[data-day]"),
    );
    await use(page, trigger);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

// Runs in the page: the text of each of `buttons` that isn't whole, with the
// 3px a focus ring takes, inside the window and above the dialog's footer.
// With `reach`, it scrolls to each first.
const cutOff = (buttons, reach) => {
  const dialog = document.querySelector("[role=dialog]");
  const footer = dialog.lastElementChild.getBoundingClientRect();
  return buttons
    .filter((button) => {
      if (reach) button.scrollIntoView({ block: "nearest" });
      const box = button.getBoundingClientRect();
      return box.top - 3 < 0 || box.bottom + 3 > footer.top || box.height === 0;
    })
    .map((button) => button.textContent);
};

const pickers = [
  ["DatePicker", 0],
  ["DateRangePicker's From calendar", 1],
  ["DateRangePicker's To calendar", 2],
];

for (const [name, index] of pickers)
  test(`${name}: Close closes the dialog, returns focus to the trigger and picks nothing`, () =>
    withCalendar([375, 667], index, async (page, trigger) => {
      const text = await trigger.textContent();
      await close(page).tap();
      await dialog(page).waitFor({ state: "detached" });
      assert.ok(await trigger.evaluate((el) => el === document.activeElement));
      assert.equal(await trigger.textContent(), text);
      assert.equal(await page.locator("output").textContent(), "0");
    }));

for (const [where, size] of [
  ["a phone held sideways", [667, 331]],
  ["400% zoom", [320, 256]],
])
  for (const [name, index] of pickers)
    test(`${name}, at ${where}: the calendar scrolls, and Close stays in view`, () =>
      withCalendar(size, index, async (page) => {
        // Close, and the whole dialog, are in the window
        const inWindow = async (view) => {
          for (const part of [dialog(page), close(page)]) {
            const box = await part.boundingBox();
            assert.ok(box.y >= 0 && box.y + box.height <= size[1], view);
          }
        };
        const focused = () =>
          page
            .locator(":focus")
            .evaluate((el, cutOff) => eval(cutOff)([el]), `(${cutOff})`);

        await inWindow("at open");
        assert.deepEqual(await focused(), [], "the day focused at open");
        for (const key of ["PageDown", "Home", "ArrowUp", "ArrowUp", "End"]) {
          await page.keyboard.press(key);
          assert.deepEqual(await focused(), [], key);
        }
        for (const key of Array(4).fill("ArrowDown")) {
          await page.keyboard.press(key);
          assert.deepEqual(await focused(), [], key);
        }

        // Tab wraps from Close to the month toggle, and Shift+Tab back (#567)
        await close(page).focus();
        await page.keyboard.press("Tab");
        assert.deepEqual(await focused(), [], "Tab from Close");
        await page.keyboard.press("Shift+Tab");
        assert.ok(
          await close(page).evaluate((el) => el === document.activeElement),
        );

        // Every button of the day, month and year views
        const views = { day: null, month: 0, year: 1 };
        for (const [view, toggle] of Object.entries(views)) {
          if (toggle !== null)
            await dialog(page).getByRole("button").nth(toggle).press("Enter");
          await inWindow(view);
          const cut = await dialog(page)
            .locator("button")
            .evaluateAll(
              (buttons, cutOff) =>
                // The last is Close
                eval(cutOff)(buttons.slice(0, -1), true),
              `(${cutOff})`,
            );
          assert.deepEqual(cut, [], view);
        }
        assert.equal(await page.evaluate(() => window.scrollY), 0);
      }));
