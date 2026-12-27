// A Dialog or AlertDialog taller than the window scrolls (#567). It used to
// run past the window's top and bottom, where nothing brought its title,
// actions or close cross into view, as at 400% zoom. In Chromium, with real
// keys, mouse and wheel: the dialog keeps 18px from the window's top and
// bottom; the wheel and the keyboard reach all of it, without scrolling the
// page behind; Tab and Shift+Tab, which wrap inside the dialog, always leave
// the focused control and its ring in view; and a press never scrolls it.
//
// It opens at its top. When the control that would take focus is out of view
// there, the dialog itself takes it, with the library's ring. An `autoFocus`
// still decides, and a dialog that fits focuses its first control.
//
// The page is dialog-scroll.page.jsx: the React components themselves,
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
  new URL("./dialog-scroll.page.jsx", import.meta.url),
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
      `${fullCssSources()}\n@source "${pageSource}";\n@source inline("max-h-none min-h-0 overflow-visible");`,
    ),
  ]);
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

const zoomed = { width: 320, height: 256 };
const desktop = { width: 1024, height: 768 };

const dialog = (page) => page.locator("[role=dialog], [role=alertdialog]");

// Opens `scenario`'s dialog in a window of `viewport`'s size with Enter, or
// with `click`, and runs `use` on the page. Nothing logs an error or a
// warning, and the page behind never scrolls.
async function withDialog(
  scenario,
  viewport,
  use,
  { className, click = false } = {},
) {
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        errors.push(message.text());
    });
    await page.setContent(
      `<!doctype html><html lang="ms"><head><style>${css}${still}</style></head><body class="bg-bg-white"><div id="root"></div><script>Object.assign(window, ${JSON.stringify({ scenario, className })})</script><script>${script}</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready.length === 1);
    const trigger = page.getByRole("button", { name: "Open", exact: true });
    if (click) await trigger.click();
    else await trigger.press("Enter");
    await page.waitForFunction(() =>
      document.activeElement.closest("[role=dialog], [role=alertdialog]"),
    );
    await use(page);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

// What has focus: the name of a control, or "the dialog"; whether it's whole
// inside the dialog and the window, with the 3px its ring takes; and how far
// the dialog is scrolled
const read = (page) =>
  dialog(page).evaluate((dialog) => {
    const active = document.activeElement;
    const own = active === dialog;
    const outer = dialog.getBoundingClientRect();
    const box = active.getBoundingClientRect();
    const ring = own ? 0 : 3;
    return {
      focused: own
        ? "the dialog"
        : active.ariaLabel || active.textContent.trim(),
      whole:
        box.top - ring >= Math.max(0, outer.top) &&
        box.bottom + ring <= Math.min(innerHeight, outer.bottom),
      scrolled: dialog.scrollTop,
    };
  });

const controls = {
  dialog: ["Sebab", "Lapor kejadian", "Batal", "Ya, teruskan", "Close"],
  alert: ["Kembali", "Ya, teruskan", "Close"],
  long: ["Setuju", "Batal", "Close"],
};

for (const [scenario, names] of Object.entries(controls)) {
  test(`"${scenario}" at 400% zoom: the dialog stays 18px inside the window, and the wheel reaches its end`, () =>
    withDialog(scenario, zoomed, async (page) => {
      const box = await dialog(page).boundingBox();
      assert.equal(Math.round(box.y), 18);
      assert.equal(Math.round(box.y + box.height), zoomed.height - 18);
      await page.mouse.move(160, 128);
      await page.mouse.wheel(0, 100_000);
      await page.waitForFunction(() => {
        const dialog = document.querySelector(
          "[role=dialog], [role=alertdialog]",
        );
        return (
          dialog.scrollTop > 0 &&
          dialog.scrollTop + dialog.clientHeight >= dialog.scrollHeight - 1
        );
      });
    }));

  test(`"${scenario}" at 400% zoom: Tab and Shift+Tab, wrapping too, keep the focused control in view`, () =>
    withDialog(scenario, zoomed, async (page) => {
      if ((await read(page)).focused !== names[0])
        await page.keyboard.press("Tab");
      const visit = async (key, order) => {
        for (const name of order) {
          await page.keyboard.press(key);
          const { focused, whole } = await read(page);
          assert.deepEqual({ focused, whole }, { focused: name, whole: true });
        }
      };
      assert.equal((await read(page)).focused, names[0]);
      await visit("Tab", [...names.slice(1), ...names]);
      await visit("Shift+Tab", [...names].reverse().slice(1));
      await visit("Shift+Tab", [...names].reverse());
    }));
}

for (const [name, scenario, viewport, focused] of [
  ["whose first control is in view", "dialog", zoomed, "Sebab"],
  ["whose first control is out of view", "alert", zoomed, "the dialog"],
  ["taller than any window", "long", desktop, "the dialog"],
  ["that fits", "alert", desktop, "Kembali"],
  ["whose only control is its close cross", "short", desktop, "Close"],
])
  test(`a dialog ${name} opens at its top, with focus on ${focused}`, () =>
    withDialog(scenario, viewport, async (page) => {
      assert.deepEqual(await read(page), { focused, whole: true, scrolled: 0 });
    }));

test("focus on the dialog itself shows the library's ring after a key, and none after a click", async () => {
  const style = (page) =>
    dialog(page).evaluate((dialog) => {
      const { boxShadow, outlineStyle } = getComputedStyle(dialog);
      return { inset: /3px inset/.test(boxShadow), outlineStyle };
    });
  for (const click of [false, true])
    await withDialog(
      "long",
      desktop,
      async (page) =>
        assert.deepEqual(await style(page), {
          inset: !click,
          outlineStyle: "none",
        }),
      { click },
    );
});

test("the arrow keys scroll a dialog that has focus itself", () =>
  withDialog("long", desktop, async (page) => {
    await page.keyboard.press("ArrowDown");
    await page.waitForFunction(
      () => document.querySelector("[role=dialog]").scrollTop > 0,
    );
  }));

test("an `autoFocus` decides, and is in view", () =>
  withDialog("cancel", desktop, async (page) => {
    const { focused, whole } = await read(page);
    assert.deepEqual({ focused, whole }, { focused: "Batal", whole: true });
  }));

test("a press on a control that's partly out of view doesn't scroll the dialog", () =>
  withDialog("dialog", zoomed, async (page) => {
    // The field's lower half shows at the dialog's top
    const y = await page.getByLabel("Sebab").evaluate((field) => {
      const dialog = field.closest("[role=dialog]");
      const top = dialog.getBoundingClientRect().top;
      const box = field.getBoundingClientRect();
      dialog.scrollTop += box.top + box.height / 2 - top;
      return top + box.height / 4;
    });
    const { scrolled } = await read(page);
    assert.ok(scrolled > 0);
    await page.mouse.click(160, y);
    assert.equal((await read(page)).scrolled, scrolled);
  }));

test("a dialog of two lines holds its close cross, and doesn't scroll", () =>
  withDialog("short", desktop, async (page) => {
    const [scrolls, clear] = await dialog(page).evaluate((dialog) => {
      const cross = dialog.querySelector("button").getBoundingClientRect();
      const box = dialog.getBoundingClientRect();
      return [
        dialog.scrollHeight > dialog.clientHeight,
        // As far from the bottom as from the top
        Math.round(box.bottom - cross.bottom - (cross.top - box.top)),
      ];
    });
    assert.deepEqual([scrolls, clear], [false, 0]);
  }));

test("with `overflow-visible`, focus at open goes to a control past the dialog's edge", () =>
  withDialog(
    "short",
    desktop,
    async (page) => assert.equal((await read(page)).focused, "Close"),
    { className: "min-h-0 overflow-visible" },
  ));

test("an author's `max-h-none` and `overflow-visible` win", () =>
  withDialog(
    "long",
    desktop,
    async (page) => {
      const { height } = await dialog(page).boundingBox();
      assert.ok(height > desktop.height);
      assert.equal(
        await dialog(page).evaluate((el) => getComputedStyle(el).overflowY),
        "visible",
      );
    },
    { className: "max-h-none overflow-visible" },
  ));
