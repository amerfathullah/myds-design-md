// Styles that components name must be ones Tailwind and the preset generate.
// Each part here once named a class that generated nothing, so it rendered
// without the style: the Footer's agency name now renders in Poppins, medium
// and large SearchBars at `body-md` whatever text is around them, Dialog and
// AlertDialog with `shadow-card`, and InputOTP's caret blinks, except under
// `prefers-reduced-motion`. The Switch's track transitions its colours only,
// so its focus ring shows at once.
//
// The page is named-styles.page.jsx: the React components themselves, bundled
// with esbuild, on the stylesheet the Tailwind import compiles for full.css's
// sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./named-styles.page.jsx", import.meta.url),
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
      define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
      logLevel: "silent",
    }),
    // `shadow-card` for the reference element beside the page
    compile(`${fullCssSources()}\n@source inline("shadow-card");`),
  ]);
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  css = compiled;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens `name` from the page file and runs `use` on it
async function withPage(name, use, { reducedMotion = "no-preference" } = {}) {
  const context = await browser.newContext({ reducedMotion });
  try {
    const page = await context.newPage();
    await page.setContent(
      `<!doctype html><html><head><style>${css}</style></head><body><div id="root"></div><div id="card" class="shadow-card"></div><script>window.page=${JSON.stringify(name)}</script><script>${script}</script></body></html>`,
    );
    return await use(page);
  } finally {
    await context.close();
  }
}

const styleOf = (locator, props) =>
  locator.evaluate((element, names) => {
    const style = getComputedStyle(element);
    return Object.fromEntries(names.map((name) => [name, style[name]]));
  }, props);

test("the Footer's agency name is in Poppins", () =>
  withPage("page", async (page) => {
    const { fontFamily } = await styleOf(page.getByText("Jabatan Contoh"), [
      "fontFamily",
    ]);
    assert.match(fontFamily, /^Poppins,/);
  }));

test("each SearchBar size sets its own text size", () =>
  withPage("page", async (page) => {
    const sizes = {};
    for (const size of ["small", "medium", "large"])
      sizes[size] = await styleOf(page.locator(`[data-search="${size}"]`), [
        "fontSize",
        "lineHeight",
      ]);
    assert.deepEqual(sizes, {
      small: { fontSize: "14px", lineHeight: "20px" },
      medium: { fontSize: "16px", lineHeight: "24px" },
      large: { fontSize: "16px", lineHeight: "24px" },
    });
  }));

for (const [name, role] of [
  ["dialog", "dialog"],
  ["alert", "alertdialog"],
])
  test(`${role === "dialog" ? "Dialog" : "AlertDialog"} has the card shadow`, () =>
    withPage(name, async (page) => {
      // Tailwind composes each box-shadow from the same empty layers
      const card = await page
        .locator("#card")
        .evaluate((element) => getComputedStyle(element).boxShadow);
      assert.match(card, /24px/);
      const { boxShadow } = await styleOf(page.getByRole(role), ["boxShadow"]);
      assert.equal(boxShadow, card);
    }));

// The caret's running animations, in the empty slot the input would fill next
const caret = (page) =>
  page.locator("[data-slot] div div").evaluate((element) =>
    element.getAnimations().map((animation) => {
      const { duration, iterations } = animation.effect.getTiming();
      return {
        opacities: [
          ...new Set(animation.effect.getKeyframes().map((k) => k.opacity)),
        ].sort(),
        duration,
        endless: iterations === Infinity,
      };
    }),
  );

test("InputOTP's caret blinks", () =>
  withPage("page", async (page) => {
    await page.getByRole("textbox", { name: "Kod" }).focus();
    assert.deepEqual(await caret(page), [
      { opacities: ["0", "1"], duration: 1250, endless: true },
    ]);
  }));

test("InputOTP's caret shows without blinking under reduced motion", () =>
  withPage(
    "page",
    async (page) => {
      await page.getByRole("textbox", { name: "Kod" }).focus();
      assert.deepEqual(await caret(page), []);
      const { opacity } = await styleOf(page.locator("[data-slot] div div"), [
        "opacity",
      ]);
      assert.equal(opacity, "1");
    },
    { reducedMotion: "reduce" },
  ));

test("the Switch's track fades its colours, not its ring", () =>
  withPage("page", async (page) => {
    const track = await styleOf(page.locator("[data-state].rounded-full"), [
      "transitionProperty",
      "transitionDuration",
    ]);
    const properties = track.transitionProperty.split(", ");
    assert.ok(
      properties.includes("background-color"),
      track.transitionProperty,
    );
    assert.ok(properties.includes("border-color"), track.transitionProperty);
    assert.ok(!properties.includes("all"), track.transitionProperty);
    assert.ok(!properties.includes("box-shadow"), track.transitionProperty);
    assert.equal(track.transitionDuration, "0.2s");
  }));
