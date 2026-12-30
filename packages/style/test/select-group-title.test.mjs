// A SelectGroupTitle's text is at least 4.5:1 against its panel in light and
// dark, as WCAG AA asks of text, and is the colour `txt-black-500` gives in
// each theme, as a Combobox's group title is. It was the primitive
// `gray-400`, which the design guideline draws: 2.56:1 in light (#631).
//
// The page is select-separator.page.jsx: the React components themselves,
// bundled with esbuild, on the stylesheet the Tailwind import compiles for
// full.css's sources, and on full.css.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./select-separator.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// The utility the title's colour is compared with
const probeSource = '@source inline("text-txt-black-500");';

// The stylesheet a Tailwind consumer compiles from the library's sources, and
// full.css
const stylesheets = {
  "the Tailwind import": () => compile(`${fullCssSources()}\n${probeSource}`),
  "full.css": () => compileFull(probeSource),
};

let browser;
let script;
before(async () => {
  const bundle = await build({
    entryPoints: [pageSource],
    bundle: true,
    write: false,
    format: "iife",
    jsx: "automatic",
    nodePaths: [reactModules],
    define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
  });
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

// Transitions and animations off, so the open list reads as it ends
const html = (css) =>
  `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><i id="probe" class="text-txt-black-500"></i><div id="root"></div><script>${script}</script></body></html>`;

// Runs in the page: the title's colour, `txt-black-500` and the panel's
// background, each as 8-bit RGBA
function readColours() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgba = (colour) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  };
  const style = (selector) =>
    getComputedStyle(document.querySelector(selector));
  return {
    title: rgba(style("[data-test=title]").color),
    token: rgba(style("#probe").color),
    panel: rgba(style("[data-test=panel]").backgroundColor),
  };
}

function luminance([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

// The WCAG contrast ratio of two opaque colours
function contrast(a, b) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

test("a SelectGroupTitle is `txt-black-500`, at least 4.5:1 against its panel, in light and dark", async () => {
  for (const [entry, stylesheet] of Object.entries(stylesheets)) {
    const page = await browser.newPage();
    try {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setContent(html(await stylesheet()));
      await page.waitForSelector("[data-test=title]");
      for (const theme of ["light", "dark"]) {
        await page.evaluate(
          (dark) => document.documentElement.classList.toggle("dark", dark),
          theme === "dark",
        );
        const { title, token, panel } = await page.evaluate(readColours);
        const ratio = contrast(title, panel);
        assert.deepEqual([title[3], panel[3]], [255, 255], "opaque colours");
        assert.ok(
          ratio >= 4.5,
          `${entry}, ${theme}: ${ratio.toFixed(2)}:1, under 4.5:1`,
        );
        assert.deepEqual(title, token, `${entry}, ${theme}: the token`);
      }
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  }
});
