// Tooltip triggers in Chromium, with real keyboard and mouse input, in a form
// that holds a text field, a bare TooltipTrigger, a TableTooltip and a
// DataTable with `meta.tooltip`, then its own submit button. TooltipTrigger's
// button is `type="button"` (#306), so none of the triggers is the form's
// default button: Enter in the text field submits once, through the form's
// own submit button. Enter, Space or a click on a trigger submits nothing.
//
// The page is tooltip-form.page.jsx: the React components themselves,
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
  new URL("./tooltip-form.page.jsx", import.meta.url),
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
  html = `<!doctype html><html><head><style>${css}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens the page and runs `use` on it once React has rendered it. Nothing
// logs an error or a warning.
async function withPage(use) {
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
    await page.setContent(html);
    await page.waitForFunction(() => window.ready.length === 1);
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// The triggers' names, in the form's order
const triggers = ["Maklumat", "Maklumat jadual", "Maklumat umur"];

const trigger = (page, name) =>
  page.locator(`form button[aria-label="${name}"]`);

// The form's submits so far, by their submitter's `data-test` or name
const submits = (page) => page.evaluate(() => [...window.submits]);

// Waits two frames, so anything a key press or click does has happened
const frames = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

test("Enter in the text field submits once, through the form's own submit button", async () => {
  await withPage(async (page) => {
    await page.getByLabel("Catatan").focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => window.submits.length > 0);
    await frames(page);
    assert.deepEqual(await submits(page), ["submit"]);
  });
});

test('every trigger is `type="button"`', async () => {
  await withPage(async (page) => {
    const types = {};
    for (const name of triggers)
      types[name] = await trigger(page, name).evaluate((button) => ({
        attribute: button.getAttribute("type"),
        property: button.type,
      }));
    const typeButton = { attribute: "button", property: "button" };
    assert.deepEqual(
      types,
      Object.fromEntries(triggers.map((name) => [name, typeButton])),
    );
  });
});

for (const [input, activate] of [
  ["Enter", (page) => page.keyboard.press("Enter")],
  ["Space", (page) => page.keyboard.press("Space")],
  ["a click", null],
])
  test(`${input} on each trigger submits nothing`, async () => {
    await withPage(async (page) => {
      const actual = {};
      for (const name of triggers) {
        if (activate) {
          await trigger(page, name).focus();
          await activate(page);
        } else await trigger(page, name).click();
        await frames(page);
        actual[name] = await submits(page);
      }
      assert.deepEqual(
        actual,
        Object.fromEntries(triggers.map((name) => [name, []])),
      );
    });
  });
