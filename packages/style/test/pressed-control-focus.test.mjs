// Focus after a press that removes, hides or disables the pressed control, in
// Chromium with real keys and clicks (#498, #469, ADR-0019). A Pill's remove button
// and DataTable's "Clear selection" pass focus to the next control.
// SearchBarClearButton passes it to the bar's input. Previous and Next keep
// it at their end of the range, where they look as a natively disabled button
// does, and so do the calendars' previous and next at `minYear` and `maxYear`
// (#469). A dialog that closes with what was pressed returns focus to its own
// opener. The unit tests check more cases in happy-dom, where a click moves
// no focus and hiding or disabling an element doesn't drop it.
//
// The page is pressed-control-focus.page.jsx: the React components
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
  new URL("./pressed-control-focus.page.jsx", import.meta.url),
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

// Opens the page as `scenario` and runs `use` on it once React has rendered
// it, with transitions and animations off unless `animated`. Nothing logs an
// error or a warning.
async function withPage(
  scenario,
  use,
  { animated = false, theme = "light", ...options } = {},
) {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 768 },
    ...options,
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
      `<!doctype html><html lang="ms" class="${theme}"><head><style>${css}${animated ? "" : still}</style></head><body class="bg-bg-white"><div id="root"></div><script>window.scenario=${JSON.stringify(scenario)}</script><script>${script}</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready.length === 1);
    await use(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const button = (page, name) => page.getByRole("button", { name, exact: true });

// The name of the element that has focus
const focused = (page) =>
  page.evaluate(() => {
    const active = document.activeElement;
    return active === document.body
      ? "<body>"
      : active.getAttribute("aria-label") || active.textContent.trim();
  });

// Presses `target` with a key or a click
const press = (target, input) =>
  input === "click" ? target.click() : target.press(input);

// The page the pagination is on
const current = (page) => page.locator("output").textContent();

for (const input of ["Enter", "click"]) {
  test(`${input} on a Pill's remove button moves focus to the next control`, () =>
    withPage("pills", async (page) => {
      await press(button(page, "Buang A"), input);
      assert.equal(await focused(page), "Buang B");
      await press(button(page, "Buang B"), input);
      assert.equal(await focused(page), "After");
    }));

  test(`in an open Dialog, ${input} on a Pill's remove button keeps focus among the dialog's controls`, () =>
    withPage("pill-dialog", async (page) => {
      await button(page, "Open").click();
      await press(button(page, "Buang B"), input);
      assert.equal(await focused(page), "Close");
      await page.keyboard.press("Shift+Tab");
      assert.equal(await focused(page), "Buang A");
    }));

  test(`${input} on SearchBar's clear button clears the query and moves focus to the input`, () =>
    withPage("search", async (page) => {
      await press(button(page, "Clear"), input);
      assert.equal(await focused(page), "Cari");
      await page.keyboard.type("lesen");
      assert.equal(await page.getByRole("combobox").inputValue(), "lesen");
    }));

  test(`${input} on DataTable's "Clear selection" moves focus to the first row's radio, and selects nothing`, () =>
    withPage(
      "table",
      async (page) => {
        const radios = page.getByRole("radio");
        await radios.nth(1).click();
        await press(button(page, "Clear selection"), input);
        // Once the button's transition has hidden it
        await button(page, "Clear selection").waitFor({ state: "hidden" });
        assert.equal(
          await radios.first().evaluate((el) => el === document.activeElement),
          true,
        );
        assert.equal(
          await page.getByRole("radio", { checked: true }).count(),
          0,
        );
      },
      { animated: true },
    ));

  for (const [name, back, end, other] of [
    ["Previous", "Tab", "1", "Next"],
    ["Next", "Shift+Tab", "3", "Previous"],
  ])
    test(`${input} on ${name} keeps focus on it at its end, where more presses do nothing, and Tab moves on`, () =>
      withPage("pagination", async (page) => {
        const target = button(page, name);
        await press(target, input);
        assert.equal(await focused(page), name);
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");
        assert.equal(await current(page), end);
        assert.equal(await focused(page), name);
        assert.equal(await target.getAttribute("aria-disabled"), "true");
        await page.keyboard.press(back);
        assert.equal(await focused(page), other);
        assert.equal(await target.evaluate((el) => el.disabled), true);
        assert.equal(await target.getAttribute("aria-disabled"), null);
      }));
}

// The calendars' previous and next buttons, in the desktop popover and, below
// `lg:`, in the dialog
const desktop = { width: 1024, height: 768 };
const mobile = { width: 390, height: 844 };

// Opens the picker's calendar number `index`
async function openCalendar(page, index = 0) {
  await page.locator("button[aria-haspopup]:visible").nth(index).click();
  await page.getByRole("dialog").waitFor();
}

// The caption's month and year
const caption = async (page) =>
  (await page.getByRole("status").getByRole("button").allTextContents()).join(
    " ",
  );

const look = (target) =>
  target.evaluate((el) => {
    const of = (element) => {
      const { color, backgroundColor, borderColor, cursor, opacity, stroke } =
        getComputedStyle(element);
      return { color, backgroundColor, borderColor, cursor, opacity, stroke };
    };
    return [of(el), of(el.querySelector("svg"))];
  });

for (const [where, viewport] of [
  ["popover", desktop],
  ["mobile dialog", mobile],
])
  for (const input of ["Enter", "click"])
    for (const [what, scenario, index, name, opposite, end] of [
      [
        "DatePicker",
        "date-picker",
        0,
        "Go to the Next Month",
        "Go to the Previous Month",
        "December 2026",
      ],
      [
        "DateRangePicker's From calendar",
        "date-range",
        0,
        "Go to the Previous Month",
        "Go to the Next Month",
        "January 2024",
      ],
      [
        "DateRangePicker's To calendar",
        "date-range",
        1,
        "Go to the Next Month",
        "Go to the Previous Month",
        "December 2026",
      ],
    ])
      test(`in ${what}'s ${where}, ${input} on "${name}" keeps focus on it at the limit, and Tab moves on`, () =>
        withPage(
          scenario,
          async (page) => {
            await openCalendar(page, index);
            const target = button(page, name);
            await press(target, input);
            assert.equal(await caption(page), end);
            assert.equal(await focused(page), name);
            await page.keyboard.press("Enter");
            await page.keyboard.press("Space");
            assert.equal(await caption(page), end);
            assert.equal(await focused(page), name);
            assert.equal(await target.getAttribute("aria-disabled"), "true");
            await page.keyboard.press(
              name.includes("Next") ? "Shift+Tab" : "Tab",
            );
            assert.equal(await focused(page), opposite);
            assert.equal(await target.evaluate((el) => el.disabled), true);
          },
          { viewport },
        ));

test("in the calendar's month view, next year keeps focus on it at the limit", () =>
  withPage("date-picker", async (page) => {
    await openCalendar(page);
    await button(page, "Go to the Previous Month").click();
    await page.getByRole("status").getByRole("button").first().press("Enter");
    await button(page, "Go to the Previous Year").press("Enter");
    const next = button(page, "Go to the Next Year");
    await next.press("Enter");
    await page.keyboard.press("Enter");
    assert.equal(await caption(page), "October 2026");
    assert.equal(await focused(page), "Go to the Next Year");
  }));

for (const theme of ["light", "dark"])
  for (const forcedColors of ["none", "active"])
    test(`the calendar's next button at the limit looks the same with focus as without, in ${theme}${forcedColors === "active" ? " under forced colours" : ""}`, () =>
      withPage(
        "date-picker",
        async (page) => {
          await openCalendar(page);
          const next = button(page, "Go to the Next Month");
          const enabled = await look(next);
          await next.click();
          assert.equal(await next.getAttribute("aria-disabled"), "true");
          const kept = await look(next);
          await page.keyboard.press("Shift+Tab");
          assert.equal(await next.evaluate((el) => el.disabled), true);
          assert.deepEqual(kept, await look(next));
          assert.notDeepEqual(kept, enabled);
        },
        { theme, forcedColors },
      ));

for (const [what, animated] of [
  ["pill", false],
  ["pill", true],
  ["callout", false],
  ["callout", true],
])
  test(`a ${what} whose \`onDismiss\` closes its Dialog leaves focus on the Dialog's opener, with animations ${animated ? "on" : "off"}`, () =>
    withPage(
      `${what}-closes-dialog`,
      async (page) => {
        await button(page, "Open").click();
        await button(page, "Buang A").press("Enter");
        await page.getByRole("dialog").waitFor({ state: "detached" });
        await page.waitForTimeout(20);
        assert.equal(await focused(page), "Open");
      },
      { animated },
    ));

for (const theme of ["light", "dark"])
  for (const forcedColors of ["none", "active"])
    test(`a kept disabled button looks as a natively disabled one does, in every variant, in ${theme}${forcedColors === "active" ? " under forced colours" : ""}`, () =>
      withPage(
        "looks",
        async (page) => {
          const looks = () =>
            page.locator("[data-variant]").evaluateAll((rows) =>
              rows.map((row) => [
                row.dataset.variant,
                ...[...row.children].map((el) => {
                  const { color, backgroundColor, borderColor, cursor } =
                    getComputedStyle(el);
                  return { color, backgroundColor, borderColor, cursor };
                }),
              ]),
            );
          const rows = await looks();
          assert.equal(rows.length, 8);
          for (const [variant, native, kept] of rows)
            assert.deepEqual(kept, native, variant);
          // Hovered, it doesn't take the hover colours
          for (const [i, [variant, native]] of rows.entries()) {
            await page
              .locator("[data-variant]")
              .nth(i)
              .locator("button")
              .nth(1)
              .hover();
            assert.deepEqual((await looks())[i][2], native, variant);
          }
        },
        { theme, forcedColors },
      ));
