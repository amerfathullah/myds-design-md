// Focus after a Callout's dismissal, in Chromium, with real mouse and
// keyboard input (#310, ADR-0019). Whatever input dismisses a callout, focus
// moves to the first control after the callout's place, without scrolling.
// After a click, that control doesn't match `:focus-visible`, so it draws no
// ring; after Tab then Enter, it does. In an open Dialog, focus stays among
// the dialog's controls, and Shift+Tab moves backwards at once. In an open
// Popover, focus stays among the popover's controls, else goes to the
// popover itself, and the popover stays open. The unit
// tests check where focus goes in happy-dom, which has no `:focus-visible`
// heuristics.
//
// The page is callout-focus.page.jsx: the React components themselves,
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
  new URL("./callout-focus.page.jsx", import.meta.url),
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

// Transitions and animations off, so each state reads as it ends
const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

// Opens the page as `scenario` and runs `use` on it once React has rendered
// it. Nothing logs an error or a warning.
async function withPage(scenario, use) {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 768 },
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
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// The focused element's text or name, and whether it matches
// `:focus-visible`
const focused = (page) =>
  page.evaluate(() => {
    const active = document.activeElement;
    return {
      name:
        active === document.body
          ? "<body>"
          : active.getAttribute("aria-label") ||
            active.getAttribute("role") ||
            active.textContent.trim(),
      visible: active.matches(":focus-visible"),
    };
  });

const callouts = (page) => page.locator('[role="note"]').count();

const dismissers = [
  ["the cross", (page) => page.getByRole("button", { name: "Dismiss" })],
  ["a CalloutClose", (page) => page.getByRole("button", { name: "Got it" })],
];

for (const [name, dismisser] of dismissers) {
  test(`a mouse click on ${name} moves focus to the next Button, which shows no ring`, () =>
    withPage("page", async (page) => {
      await dismisser(page).click();
      assert.equal(await callouts(page), 0);
      assert.deepEqual(await focused(page), { name: "After", visible: false });
    }));

  test(`Tab then Enter on ${name} moves focus to the next Button, which shows its ring`, () =>
    withPage("page", async (page) => {
      await page.getByRole("button", { name: "Before" }).focus();
      // From "Before": the cross is after "Got it" in the callout
      const presses = name === "the cross" ? 2 : 1;
      for (let i = 0; i < presses; i++) await page.keyboard.press("Tab");
      assert.equal(
        await dismisser(page).evaluate((el) => el === document.activeElement),
        true,
      );
      await page.keyboard.press("Enter");
      assert.equal(await callouts(page), 0);
      assert.deepEqual(await focused(page), { name: "After", visible: true });
    }));

  test(`in an open Dialog, Enter on ${name} keeps focus in the dialog, and Shift+Tab moves backwards at once`, () =>
    withPage("dialog", async (page) => {
      await dismisser(page).focus();
      await page.keyboard.press("Enter");
      assert.equal(await callouts(page), 0);
      // The Dialog's own close button follows the callout
      assert.deepEqual(await focused(page), { name: "Close", visible: true });
      await page.keyboard.press("Shift+Tab");
      assert.deepEqual(await focused(page), { name: "Inside", visible: true });
    }));

  test(`in an open Popover, Enter on ${name} moves focus to the popover's own control, and the popover stays open`, () =>
    withPage("popover", async (page) => {
      await dismisser(page).focus();
      await page.keyboard.press("Enter");
      assert.equal(await callouts(page), 0);
      assert.deepEqual(await focused(page), { name: "Inside", visible: true });
      assert.equal(await page.getByRole("dialog").count(), 1);
    }));

  test(`in an open Popover holding only the callout, Enter on ${name} moves focus to the popover`, () =>
    withPage("popover-alone", async (page) => {
      await dismisser(page).focus();
      await page.keyboard.press("Enter");
      assert.equal(await callouts(page), 0);
      assert.equal(
        await page
          .getByRole("dialog")
          .evaluate((popover) => popover === document.activeElement),
        true,
      );
    }));
}
