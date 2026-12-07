// The ring on a highlighted SelectItem and DropdownItem, in Chromium (#270).
// Radix marks the item the arrow keys or the pointer move to, which holds
// focus, and it takes a fill and a darker text colour. The fill is 1.13:1
// against the `bg-dialog` panel in dark and 1.10:1 in light (a `danger`
// DropdownItem's `bg-danger-50`, 1.04:1 and 1.09:1), so the item also draws a
// 3px inset ring: `fr-primary` on every SelectItem and on a `default`
// DropdownItem, `fr-danger` on a `danger` one. In both themes it contrasts at
// least 3:1, unrounded, with the item's fill and with the panel, as WCAG's
// SC 1.4.11 asks of a focus indicator.
//
// Each Select, single and `multiple`, at each size, and the Dropdown, opens
// from its trigger with Enter, and ArrowDown, ArrowDown and ArrowUp move the
// highlight. After each key, in each theme, only the highlighted item has a
// ring, and no item draws an outline. Under forced colours, where rings
// don't render, the highlighted item still draws its solid 2px outline, and
// no other item draws one (#159).
//
// The page is menu-item-ring.page.jsx: the React components themselves,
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
  new URL("./menu-item-ring.page.jsx", import.meta.url),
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
      globalName: "menuItemRing",
      jsx: "automatic",
      nodePaths: [reactModules],
      define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
      logLevel: "silent",
    }),
    compile(`${fullCssSources()}\n@source "${pageSource}";`),
  ]);
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

// Opens a page with the composition `name`, and runs `use` on it once React
// has rendered it. Transitions and animations are off, so each state reads as
// it ends. Nothing logs an error.
async function withPage(name, use) {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 900 },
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
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Menu</title><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white"><div id="root"></div><script>${script}</script><script>menuItemRing.render(${JSON.stringify(name)})</script></body></html>`,
    );
    await page.waitForFunction(() => window.ready);
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// Waits until the browser has rendered a frame, and a task after it
const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => setTimeout(resolve)),
      ),
  );

// The box-shadow's layers, without the empty ones Tailwind composes it from
const layers = (shadow) =>
  shadow === "none"
    ? []
    : shadow
        .split(/,(?![^(]*\))/)
        .map((layer) => layer.trim())
        .filter((layer) => !/^rgba\(0, 0, 0, 0\)( 0px)+( inset)?$/.test(layer));

// WCAG 2.x relative luminance of an `rgb(…)` colour
function luminance(colour) {
  const [r, g, b] = colour
    .match(/\d+/g)
    .slice(0, 3)
    .map((channel) => {
      const c = Number(channel) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG 2.x contrast ratio between two colours
function contrast(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (lighter + 0.05) / (darker + 0.05);
}

// Whether an outline style and width, as the page's `look` gives them, draw
const draws = (outline) => {
  const [style, width] = outline.split(" ");
  return style !== "none" && parseFloat(width) !== 0;
};

const selectItems = ["Apple", "Banana", "Cherry"];
// Each composition, the item Enter highlights and the item each of the keys
// after it moves the highlight to, and the token each item's ring takes
const keys = ["ArrowDown", "ArrowDown", "ArrowUp"];
const compositions = {
  ...Object.fromEntries(
    ["single", "multiple"].flatMap((kind) =>
      ["small", "medium", "large"].map((size) => [
        `${kind} ${size}`,
        {
          highlights: ["Apple", "Banana", "Cherry", "Banana"],
          ring: Object.fromEntries(
            selectItems.map((item) => [item, "frPrimary"]),
          ),
        },
      ]),
    ),
  ),
  dropdown: {
    highlights: ["Edit", "Copy", "Delete", "Copy"],
    ring: { Edit: "frPrimary", Copy: "frPrimary", Delete: "frDanger" },
  },
};

// What the open menu shows in the current theme: which item is highlighted,
// which items draw a ring or an outline, the highlighted item's ring, and
// whether that ring contrasts at least 3:1, unrounded, with its fill and the
// panel. Every fill compared is opaque.
async function seen(page, ring) {
  const look = await page.evaluate(() => window.menuItemRing.look());
  const names = (items) => items.map(({ text }) => text);
  const highlighted = look.items.filter(
    ({ focused, highlighted }) => focused && highlighted,
  );
  const [item] = highlighted;
  const colour = item && look[ring[item.text]];
  return {
    actual: {
      highlighted: names(highlighted),
      ringed: names(look.items.filter(({ shadow }) => layers(shadow).length)),
      outlined: names(look.items.filter(({ outline }) => draws(outline))),
      ring: item && layers(item.shadow),
      "fills opaque": [look.panel, item?.background].every((fill) =>
        fill?.startsWith("rgb("),
      ),
      "against its fill": !!item && contrast(colour, item.background) >= 3,
      "against the panel": !!item && contrast(colour, look.panel) >= 3,
    },
    colour,
  };
}

for (const [name, { highlights, ring }] of Object.entries(compositions)) {
  test(`${name}: the highlighted item, and only it, draws a 3px inset ring that contrasts at least 3:1 with its fill and the panel, in both themes, as the arrow keys move it`, () =>
    withPage(name, async (page) => {
      await page.focus("[data-test=trigger]");
      const actual = {};
      const expected = {};
      for (const [index, key] of ["Enter", ...keys].entries()) {
        await page.keyboard.press(key);
        await settle(page);
        await page.waitForSelector("[data-test=panel]");
        for (const theme of ["light", "dark"]) {
          await page.evaluate(
            (dark) => document.documentElement.classList.toggle("dark", dark),
            theme === "dark",
          );
          await settle(page);
          const row = `${index}: ${key} (${theme})`;
          const { actual: state, colour } = await seen(page, ring);
          const item = highlights[index];
          actual[row] = state;
          expected[row] = {
            highlighted: [item],
            ringed: [item],
            outlined: [],
            ring: [`${colour} 0px 0px 0px 3px inset`],
            "fills opaque": true,
            "against its fill": true,
            "against the panel": true,
          };
        }
      }
      assert.deepEqual(actual, expected);
    }));

  test(`${name}: under forced colours, the highlighted item draws its solid 2px outline, and no other item draws one, in both themes`, () =>
    withPage(name, async (page) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.focus("[data-test=trigger]");
      const actual = {};
      const expected = {};
      for (const [index, key] of ["Enter", ...keys].entries()) {
        await page.keyboard.press(key);
        await settle(page);
        await page.waitForSelector("[data-test=panel]");
        for (const theme of ["light", "dark"]) {
          await page.evaluate(
            (dark) => document.documentElement.classList.toggle("dark", dark),
            theme === "dark",
          );
          await settle(page);
          const look = await page.evaluate(() => window.menuItemRing.look());
          actual[`${index}: ${key} (${theme})`] = look.items
            .filter(({ outline }) => draws(outline))
            .map(({ text, outline }) => `${text}: ${outline}`);
          expected[`${index}: ${key} (${theme})`] = [
            `${highlights[index]}: solid 2px`,
          ];
        }
      }
      assert.deepEqual(actual, expected);
    }));
}
