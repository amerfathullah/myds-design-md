// A SelectSeparator's line shows on its panel in light, dark and forced
// colours, with a light and a dark Canvas (#312). It's drawn as SelectFooter
// draws its top line, and in the same colour as that line and the panel's
// border. A line drawn as an `otl-divider` background didn't show: in dark
// that token is the panel's own `bg-dialog` colour, and forced colours paint
// a background as Canvas, the panel's colour, where a border is forced to a
// visible system colour. In each mode the line is 1px tall, has the colour of
// SelectFooter's top border, and differs from the panel's background. Its
// colour is its top border's, or its background's where it has no top border.
// Under forced colours Chromium reports the colours it forces.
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

// The stylesheet a Tailwind consumer compiles from the library's sources, and
// full.css
const stylesheets = {
  "the Tailwind import": () =>
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  "full.css": () => compileFull(`@source "${pageSource}";`),
};

// Each mode: `.dark` on `<html>`, as ThemeProvider sets it, and Playwright's
// `forcedColors` and `colorScheme`. Forced colours take the Canvas their
// colour scheme gives: white in light, black in dark.
const modes = {
  light: { dark: false, forcedColors: "none", colorScheme: "light" },
  dark: { dark: true, forcedColors: "none", colorScheme: "dark" },
  "forced colours, light Canvas": {
    dark: false,
    forcedColors: "active",
    colorScheme: "light",
  },
  "forced colours, dark Canvas": {
    dark: true,
    forcedColors: "active",
    colorScheme: "dark",
  },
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
  `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script></body></html>`;

// Runs in the page: the separator's line colour and height, the panel's
// background and SelectFooter's top-border colour
function readLines() {
  const style = (part) =>
    getComputedStyle(document.querySelector(`[data-test=${part}]`));
  const separator = document.querySelector("[data-test=separator]");
  const { borderTopStyle, borderTopWidth, borderTopColor, backgroundColor } =
    getComputedStyle(separator);
  const bordered = borderTopStyle !== "none" && parseFloat(borderTopWidth) > 0;
  return {
    line: bordered ? borderTopColor : backgroundColor,
    height: separator.getBoundingClientRect().height,
    panel: style("panel").backgroundColor,
    footer: style("footer").borderTopColor,
  };
}

test("a SelectSeparator's line is 1px tall, the colour of SelectFooter's top border, and differs from its panel, in light, dark and forced colours", async () => {
  const actual = {};
  const expected = {};
  for (const [entry, stylesheet] of Object.entries(stylesheets)) {
    const content = html(await stylesheet());
    for (const [mode, { dark, forcedColors, colorScheme }] of Object.entries(
      modes,
    )) {
      const context = await browser.newContext({ forcedColors, colorScheme });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.setContent(content);
        await page.waitForSelector("[data-test=separator]");
        await page.evaluate(
          (dark) => document.documentElement.classList.toggle("dark", dark),
          dark,
        );
        const { line, height, panel, footer } = await page.evaluate(readLines);
        assert.deepEqual(errors, []);
        actual[`${entry}: ${mode}`] = {
          line,
          height,
          "differs from the panel": line !== panel,
        };
        expected[`${entry}: ${mode}`] = {
          line: footer,
          height: 1,
          "differs from the panel": true,
        };
      } finally {
        await context.close();
      }
    }
  }
  assert.deepEqual(actual, expected);
});
