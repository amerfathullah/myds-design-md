// The chevrons of AccordionTrigger, MastheadTrigger and NavbarMenuDropdown's
// trigger, in Chromium (#431). Each points up, turned 180°, only while the
// trigger it sits in is open. They used to turn with any open ancestor that
// has the class `group`, so a closed trigger in one looked open: in a
// consumer's own `group`, or in an open outer AccordionItem, which
// accordion-disabled.test.mjs checks. How each chevron moves as it turns is
// as it was. happy-dom applies no CSS, so this needs a real browser.
//
// The page is chevron-rotation.page.jsx: the React components themselves,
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
  new URL("./chevron-rotation.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);
const pageUrl = "http://chevron-rotation.test/";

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
      // React's development build, so the test sees its warnings
      define: { ...registryDefine, "process.env.NODE_ENV": '"development"' },
      logLevel: "silent",
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  const script = bundle.outputFiles[0].text.replaceAll(
    "</script",
    "<\\/script",
  );
  html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Chevrons</title><style>${css}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens the page at `width`, in a consumer's open `group` or not, opens the
// second Masthead and the second dropdown, in the mobile menu below `xl:`,
// and runs `use` with the page and what each trigger is found by. Nothing
// logs an error or a warning.
async function withPage(use, { group, width }) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
  });
  try {
    const page = await context.newPage();
    const logged = [];
    page.on("pageerror", (error) => logged.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        logged.push(message.text());
    });
    await page.route(`${pageUrl}**`, (route) =>
      route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
    );
    await page.goto(group ? `${pageUrl}?group` : pageUrl);
    await page.waitForFunction(() => window.ready);
    await page.click("[data-test=masthead-open]");
    if (width < 1280) await page.click("[data-test=toggle]");
    const dropdown = (at) =>
      page.locator("header nav button", { hasText: `Dropdown ${at}` });
    // From the keyboard, so the mouse opens nothing
    await dropdown("open").press("Enter");
    const triggers = {};
    for (const at of ["closed", "open"]) {
      triggers[`dropdown ${at}`] = dropdown(at);
      for (const name of ["masthead", "accordion"])
        triggers[`${name} ${at}`] = page.locator(`[data-test=${name}-${at}]`);
    }
    await use(page, triggers);
    assert.deepEqual(logged, []);
  } finally {
    await context.close();
  }
}

for (const width of [390, 1280])
  for (const group of [false, true])
    test(`at ${width}px${group ? ', in a consumer\'s `<div class="group" data-state="open">`' : ""}, only an open trigger's chevron is turned`, () =>
      withPage(
        async (page, triggers) => {
          // Each chevron as it ends, once it has turned
          await page.addStyleTag({
            content: "*,::before,::after{transition:none!important}",
          });
          const actual = {};
          const want = {};
          for (const [name, trigger] of Object.entries(triggers)) {
            actual[name] = await trigger.evaluate((button) => {
              const { rotate } = getComputedStyle(button.lastElementChild);
              return {
                state: button.dataset.state,
                // `0deg` and `none` look the same
                rotate: rotate === "0deg" ? "none" : rotate,
              };
            });
            want[name] = name.endsWith("open")
              ? { state: "open", rotate: "180deg" }
              : { state: "closed", rotate: "none" };
          }
          assert.deepEqual(actual, want);
        },
        { group, width },
      ));

test("each chevron turns in its own time: Accordion's 200ms, as its content opens in (ADR-0026), the others' 150ms", () =>
  withPage(
    async (page, triggers) => {
      const durations = {};
      for (const [name, trigger] of Object.entries(triggers))
        durations[name] = await trigger.evaluate((button) => {
          const style = getComputedStyle(button.lastElementChild);
          const properties = style.transitionProperty.split(", ");
          return properties.includes("rotate") && style.transitionDuration;
        });
      assert.deepEqual(durations, {
        "dropdown closed": "0.15s",
        "dropdown open": "0.15s",
        "masthead closed": "0.15s",
        "masthead open": "0.15s",
        "accordion closed": "0.2s",
        "accordion open": "0.2s",
      });
    },
    { group: false, width: 1280 },
  ));
