// Focus as a Dialog closes, and after a press on its overlay, in Chromium
// with real mouse, touch and keyboard input. Closing a Dialog returns focus
// to what opened it, without scrolling, whichever DialogTrigger mounted last
// (#371); if a menu's item opened it, to the menu's button; if its opener has
// gone, to the next control (ADR-0019); if the opener was in a dialog or
// popover that has gone, to what opened that one (#537). A press on the
// overlay that leaves the dialog open leaves focus where it was (#492). The
// unit tests check more cases of the first in happy-dom, which moves no focus
// on a press.
//
// The page is dialog-focus.page.jsx: the React components themselves,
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
  new URL("./dialog-focus.page.jsx", import.meta.url),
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
async function withPage(scenario, use, { animated = false, ...options } = {}) {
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
      `<!doctype html><html lang="ms"><head><style>${css}${animated ? "" : still}</style></head><body class="bg-bg-white"><div id="root"></div><script>window.scenario=${JSON.stringify(scenario)}</script><script>${script}</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready.length === 1);
    await use(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const button = (page, name) => page.getByRole("button", { name, exact: true });

// Waits until a dialog is open and has taken focus
const opened = (page) =>
  page.waitForFunction(() =>
    document.querySelector('[role="dialog"]')?.contains(document.activeElement),
  );

// Waits until nothing with `role` is on the page and Radix, which moves focus
// on a timer after that, has moved it
async function closed(page, role = "dialog") {
  await page.waitForFunction(
    (role) => !document.querySelector(`[role="${role}"]`),
    role,
  );
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 20)));
}

// The name of the element that has focus
const focused = (page) =>
  page.evaluate(() => {
    const active = document.activeElement;
    return active === document.body
      ? "<body>"
      : active.getAttribute("aria-label") || active.textContent.trim();
  });

for (const animated of [false, true])
  test(`closing returns focus to the DialogTrigger that opened it, without scrolling, with animations ${animated ? "on" : "off"}`, () =>
    withPage(
      "triggers",
      async (page) => {
        for (const name of ["Open 1", "Open 2"])
          for (const input of ["click", "Enter"]) {
            const trigger = button(page, name);
            await trigger.scrollIntoViewIfNeeded();
            const scrolled = await page.evaluate(() => window.scrollY);
            if (input === "click") await trigger.click();
            else await trigger.press("Enter");
            await opened(page);
            await page.keyboard.press("Escape");
            await closed(page);
            assert.equal(await focused(page), name, input);
            assert.equal(await page.evaluate(() => window.scrollY), scrolled);
          }
      },
      { animated },
    ));

test("closing a Dialog a Dropdown item opened returns focus to the Dropdown's trigger", () =>
  withPage(
    "menu",
    async (page) => {
      await button(page, "Menu").press("Enter");
      await page.getByRole("menuitem", { name: "Delete" }).press("Enter");
      await opened(page);
      // Until the menu has gone, it returns focus to its trigger itself
      await closed(page, "menu");
      await page.keyboard.press("Escape");
      await closed(page);
      assert.equal(await focused(page), "Menu");
    },
    { animated: true },
  ));

// What opened the last dialog has gone with the dialog or popover before it
for (const animated of [false, true])
  for (const input of ["Enter", "click"])
    for (const [scenario, what, steps] of [
      ["steps", "a Dialog that closed", ["Next"]],
      ["steps", "a Dialog reopened by Back", ["Next", "Back"]],
      ["removed-steps", "a Dialog that was removed", ["Next"]],
      ["popover", "an app's popover that closed", ["Next"]],
    ])
      test(`closing a Dialog opened from ${what} returns focus to what started it, by ${input}, with animations ${animated ? "on" : "off"}`, () =>
        withPage(
          scenario,
          async (page) => {
            const press = (name) =>
              input === "click"
                ? button(page, name).click()
                : button(page, name).press(input);
            await press("Start");
            for (const name of steps) {
              await opened(page);
              await press(name);
              await button(page, name).waitFor({ state: "detached" });
            }
            await opened(page);
            await page.keyboard.press("Escape");
            await closed(page);
            assert.equal(await focused(page), "Start");
          },
          { animated },
        ));

// Radix returns focus on a timer once a dialog has gone. On a busy page, Escape
// can close the dialog Back reopened before the timer of the one Back closed
// runs. Each then opened from the other, and both close at the same time.
// Animations are off: a dialog that animates closed still takes Escape.
test("Escape right after Back, before focus has returned from the Dialog it closed, returns focus to what started them", () =>
  withPage("steps", async (page) => {
    for (const name of ["Start", "Next"]) {
      await button(page, name).click();
      await opened(page);
    }
    await button(page, "Next").waitFor({ state: "detached" });
    await button(page, "Back").focus();
    await page.evaluate(async () => {
      // Lets React render, but no timer run
      const rendered = async () => {
        for (let turn = 0; turn < 20; turn++) await null;
      };
      document.activeElement.click();
      await rendered();
      document.activeElement.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      );
      await rendered();
    });
    await closed(page);
    assert.equal(await focused(page), "Start");
  }));

test("closing a Dialog that deleted its opener moves focus to the next control", () =>
  withPage(
    "rows",
    async (page) => {
      await button(page, "Delete 1").press("Enter");
      await opened(page);
      await button(page, "Confirm").press("Enter");
      await closed(page);
      assert.equal(await focused(page), "Delete 2");
    },
    { animated: true },
  ));

// Presses the overlay in the page's corner
const presses = {
  "a left press": (page) => page.mouse.click(4, 4),
  "a right press": (page) => page.mouse.click(4, 4, { button: "right" }),
  "a tap": (page) => page.touchscreen.tap(4, 4),
};

for (const [name, press] of Object.entries(presses))
  test(`${name} on the overlay of a \`dismissible={false}\` Dialog leaves focus where it was`, () =>
    withPage(
      "locked",
      async (page) => {
        await button(page, "Open 1").click();
        await opened(page);
        await button(page, "Second").focus();
        await press(page);
        assert.equal(await page.getByRole("dialog").count(), 1);
        assert.equal(await focused(page), "Second");
        await page.keyboard.press("Shift+Tab");
        assert.equal(await focused(page), "First");
        assert.deepEqual(await page.evaluate(() => window.calls), []);
      },
      { hasTouch: true },
    ));

test("a right press on the overlay of a dismissible Dialog leaves it open and focus where it was", () =>
  withPage("triggers", async (page) => {
    await button(page, "Open 1").click();
    await opened(page);
    await button(page, "Second").focus();
    await presses["a right press"](page);
    assert.equal(await page.getByRole("dialog").count(), 1);
    assert.equal(await focused(page), "Second");
  }));

test("a left press on the overlay of a dismissible Dialog closes it, calls `onDismiss` once and returns focus to its trigger", () =>
  withPage("triggers", async (page) => {
    await button(page, "Open 1").click();
    await opened(page);
    await presses["a left press"](page);
    await closed(page);
    assert.equal(await focused(page), "Open 1");
    assert.deepEqual(await page.evaluate(() => window.calls), ["dismiss"]);
  }));

test("a right press on the overlay of DatePicker's dialog, on a phone, leaves focus in the dialog", () =>
  withPage(
    "date-picker",
    async (page) => {
      await page.getByRole("button").first().click();
      await opened(page);
      const before = await focused(page);
      await presses["a right press"](page);
      assert.equal(await page.getByRole("dialog").count(), 1);
      assert.equal(await focused(page), before);
      assert.notEqual(before, "<body>");
    },
    { viewport: { width: 390, height: 844 } },
  ));
