// The order of the layers around a dialog (ADR-0021), in Chromium with real
// presses. A Select's list, a Dropdown's menu, a Popover, a Tooltip and the
// date pickers' calendar open above the dialog they're used in, where they
// used to open behind it (#573). A Dialog opened from a Popover still covers
// it. Outside a dialog they keep their level, and an author's `z-*` wins.
//
// Toasts are above a dialog, where the overlay used to take the presses on
// them, which closed the dialog and left the toast (#571).
//
// The page is dialog-layers.page.jsx: the React components themselves,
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
  new URL("./dialog-layers.page.jsx", import.meta.url),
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
    compile(
      `${fullCssSources()}\n@source "${pageSource}";\n@source inline("z-10 z-[2000]");`,
    ),
  ]);
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

const button = (scope, name) =>
  scope.getByRole("button", { name, exact: true });

// Renders `scenario` with `globals` set on the window, opens its dialog when
// it has one at first, and runs `use`. Nothing logs an error or a warning.
async function withPage(
  scenario,
  use,
  { globals = {}, viewport = { width: 1280, height: 800 }, touch = false } = {},
) {
  const context = await browser.newContext({ viewport, hasTouch: touch });
  try {
    const page = await context.newPage();
    // A press waits for the element to be the one on top
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(
      `<!doctype html><html lang="ms"><head><style>${css}${still}</style></head><body class="bg-bg-white"><div id="root"></div><script>Object.assign(window, ${JSON.stringify({ scenario, ...globals })})</script><script>${script}</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready.length === 1);
    if (scenario === "dialog" || scenario === "alert") {
      await button(page, "Buka").click();
      await page.locator("[data-test=outer]").waitFor();
    }
    await use(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const picked = (page) => page.evaluate(() => window.picked);

// Whether `selector`'s element paints on top at its centre. A modal dialog
// takes the pointer from what's behind it, so every element gets it back
// first, or a popover over the dialog wouldn't be found.
const onTop = (page, selector) =>
  page.evaluate((selector) => {
    const style = document.head.appendChild(document.createElement("style"));
    style.textContent = "*{pointer-events:auto!important}";
    const element = document.querySelector(selector);
    const { x, y, width, height } = element.getBoundingClientRect();
    const top = document.elementFromPoint(x + width / 2, y + height / 2);
    style.remove();
    return element.contains(top);
  }, selector);

// The 15th in the first month shown
const day15 = (page) =>
  page.getByRole("gridcell").getByText("15", { exact: true }).first();

// Opens each part and picks from it, with real presses
const pickers = {
  Select: async (page) => {
    await page.getByRole("combobox", { name: "Negeri" }).click();
    await page.getByRole("option", { name: "Kedah" }).click();
    return ["kedah"];
  },
  Dropdown: async (page) => {
    await button(page, "Menu").click();
    await page.getByRole("menuitem", { name: "Padam" }).click();
    return ["menu"];
  },
  Popover: async (page) => {
    await button(page, "Tapis").click();
    await button(page, "Guna").click();
    return ["popover"];
  },
  DatePicker: async (page) => {
    await page.locator("[data-test=date] button:visible").click();
    await day15(page).click();
    return ["date"];
  },
  DateRangePicker: async (page) => {
    await page.locator("[data-test=range] button:visible").first().click();
    await day15(page).click();
    return ["range"];
  },
};

for (const scenario of ["dialog", "alert"]) {
  for (const [name, pick] of Object.entries(pickers))
    test(`"${scenario}": a ${name} opens above the dialog and takes a press`, () =>
      withPage(scenario, async (page) => {
        const expected = await pick(page);
        assert.deepEqual(await picked(page), expected);
        assert.equal(await page.locator("[data-test=outer]").count(), 1);
      }));

  test(`"${scenario}": a Tooltip opens above the dialog`, () =>
    withPage(scenario, async (page) => {
      await button(page, "Bantuan").hover();
      await page.locator("[data-test=tooltip]").waitFor();
      assert.equal(await onTop(page, "[data-test=tooltip]"), true);
    }));
}

test("a Dialog opened from a Popover covers it, and a Select in it opens above both", () =>
  withPage("popover", async (page) => {
    await button(page, "Tapis").click();
    await button(page, "Lagi").click();
    await page.locator("[data-test=inner]").waitFor();
    assert.equal(await onTop(page, "[data-test=popover]"), false);
    await pickers.Select(page);
    assert.deepEqual(await picked(page), ["kedah"]);
  }));

test("a Dialog opened from a Popover in another Dialog covers both", () =>
  withPage("dialog", async (page) => {
    await button(page, "Tapis").click();
    await button(page, "Lagi").click();
    await page.locator("[data-test=inner]").waitFor();
    assert.equal(await onTop(page, "[data-test=inner]"), true);
    assert.equal(await onTop(page, "[data-test=popover]"), false);
  }));

// The level of each layer, open in turn
async function levels(page) {
  const found = {};
  for (const [name, trigger, content] of [
    [
      "Select",
      page.getByRole("combobox", { name: "Negeri" }),
      "[role=listbox]",
    ],
    ["Dropdown", button(page, "Menu"), "[role=menu]"],
    ["Popover", button(page, "Tapis"), "[data-test=popover]"],
  ]) {
    await trigger.click();
    await page.locator(content).waitFor();
    found[name] = await page
      .locator(content)
      .evaluate((el) => getComputedStyle(el).zIndex);
    await page.keyboard.press("Escape");
    await page.locator(content).waitFor({ state: "detached" });
  }
  await button(page, "Bantuan").hover();
  const tooltip = page.locator("[data-test=tooltip]");
  await tooltip.waitFor();
  found.Tooltip = await tooltip.evaluate((el) => getComputedStyle(el).zIndex);
  return found;
}

const all = (level) => ({
  Select: level,
  Dropdown: level,
  Popover: level,
  Tooltip: level,
});

test("outside a dialog, each layer keeps its level", () =>
  withPage("page", async (page) => {
    assert.deepEqual(await levels(page), all("50"));
  }));

for (const [scenario, layerClass, level] of [
  ["dialog", "z-[2000]", "2000"],
  ["dialog", "z-10", "10"],
  ["page", "z-[2000]", "2000"],
  ["page", "z-10", "10"],
])
  test(`"${scenario}": an author's \`${layerClass}\` wins`, () =>
    withPage(
      scenario,
      async (page) => assert.deepEqual(await levels(page), all(level)),
      { globals: { layerClass } },
    ));

// What's left after a press: the toasts shown, whether the dialog is open,
// and what its field holds
const state = (page) =>
  page.evaluate(() => ({
    toasts: document.querySelectorAll("ol > li").length,
    name:
      document.querySelector("[data-test=outer] [aria-label=Nama]")?.value ??
      "the dialog closed",
  }));

const toast = (page) => page.locator("ol > li");

// Fills in the dialog's field and fires a toast from the dialog. A toast is
// kept out of what closes the dialog only once its effects have run, some
// milliseconds after it shows, so this waits for two frames.
async function fireToast(page) {
  await page.getByLabel("Nama").fill("Ali");
  await button(page, "Simpan").click();
  await toast(page).waitFor();
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
}

// Presses the middle of `target`, whatever is on top there, as a user would
async function pressAt(page, target, touch) {
  const { x, y, width, height } = await target.boundingBox();
  const at = [x + width / 2, y + height / 2];
  if (touch) await page.touchscreen.tap(...at);
  else await page.mouse.click(...at);
}

for (const [how, options] of [
  ["a click", {}],
  ["a click, with `dismissible={false}`,", { globals: { dismissible: false } }],
  ["a tap", { touch: true, viewport: { width: 375, height: 667 } }],
])
  test(`${how} on a toast's close button closes the toast, not the dialog`, () =>
    withPage(
      "dialog",
      async (page) => {
        await fireToast(page);
        await pressAt(page, toast(page).getByRole("button"), options.touch);
        await toast(page).waitFor({ state: "detached" });
        assert.deepEqual(await state(page), { toasts: 0, name: "Ali" });
      },
      options,
    ));

test("a press on a toast's text closes nothing, and one on the overlay closes the dialog", () =>
  withPage("dialog", async (page) => {
    await fireToast(page);
    await pressAt(page, toast(page).getByText("Ralat: Tidak disimpan"));
    assert.deepEqual(await state(page), { toasts: 1, name: "Ali" });
    await page.mouse.click(20, 400);
    await page.locator("[data-test=outer]").waitFor({ state: "detached" });
    assert.equal((await state(page)).toasts, 1);
  }));

test("Escape closes the toast, then the dialog", () =>
  withPage("dialog", async (page) => {
    await fireToast(page);
    // Radix hands Escape to the toast a few milliseconds after it shows
    await page.waitForTimeout(100);
    await page.keyboard.press("Escape");
    await toast(page).waitFor({ state: "detached" });
    assert.deepEqual(await state(page), { toasts: 0, name: "Ali" });
    await page.keyboard.press("Escape");
    await page.locator("[data-test=outer]").waitFor({ state: "detached" });
  }));

test("the pointer over a toast pauses it while a dialog is open", () =>
  withPage(
    "dialog",
    async (page) => {
      await fireToast(page);
      const { x, y } = await toast(page).boundingBox();
      await page.mouse.move(x + 20, y + 20);
      await page.mouse.move(x + 24, y + 20);
      await page.waitForTimeout(2000);
      assert.equal((await state(page)).toasts, 1);
      await page.mouse.move(20, 20);
      await toast(page).waitFor({ state: "detached" });
    },
    { globals: { toastDuration: 1500 } },
  ));
