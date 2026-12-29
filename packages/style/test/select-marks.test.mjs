// The marks Select and Combobox share look as the guideline's Select page
// draws them:
//
// - The count badge of a `multiple` trigger is a circle, 18, 20 or 24px by
//   size, with its count in the middle, 14px in the small and medium badges
//   and 16px in the large. It widens for a count that doesn't fit, and
//   doesn't change the trigger's height: 34, 42 or 48px with nothing picked,
//   one option or twelve.
// - The tick on a single control's picked option is a `txt-black-900` circle,
//   near-black in light and white in dark. The mark in it is `txt-white`,
//   which is the other way round, so it shows in both themes. Under forced
//   colours they're CanvasText and Canvas.
//
// The page is select-marks.page.jsx: the React components themselves, bundled
// with esbuild, on the stylesheet the Tailwind import compiles for full.css's
// sources, and on full.css.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, compileFull, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./select-marks.page.jsx", import.meta.url),
);
// The page imports React and the components' dependencies from where the
// components resolve them, so the bundle has one copy of React
const reactModules = fileURLToPath(
  new URL("../../react/node_modules", import.meta.url),
);

// The utilities the tick's colours are read from
const probes =
  '<i class="text-txt-black-900"></i><i class="text-txt-white"></i>';
const probeSource = '@source inline("text-txt-black-900 text-txt-white");';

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

// Opens `view` of the page with `css` and runs `use` on it. Transitions and
// animations are off, so an open list reads as it ends.
async function withPage(css, view, options, use) {
  const context = await browser.newContext(options);
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setContent(
      `<!doctype html><html><head><style>${css}</style><style>*,::before,::after{transition:none!important;animation:none!important}</style></head><body class="bg-bg-white" style="font-family: Arial">${probes}<div id="root"></div><script>window.view = ${JSON.stringify(view)};${script}</script></body></html>`,
    );
    await page.waitForSelector("button, [role=listbox]");
    const result = await use(page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

// Runs in the page: each trigger's height, its badge's width and height, its
// count's text size, and whether the count's middle is within a pixel of the
// badge's
function readBadges() {
  return Object.fromEntries(
    [...document.querySelectorAll("[data-test]")].map((wrapper) => {
      const name = wrapper.dataset.test;
      const count = name.split(" ").at(-1);
      const button = wrapper.querySelector("button");
      const height = button.getBoundingClientRect().height;
      const badge = [...button.querySelectorAll("span")].find(
        (span) => !span.children.length && span.textContent === count,
      );
      if (!badge) return [name, { height }];
      const box = badge.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(badge);
      const text = range.getBoundingClientRect();
      return [
        name,
        {
          height,
          badge: [box.width, box.height],
          text: getComputedStyle(badge).fontSize,
          centred: [
            text.left + text.right - box.left - box.right,
            text.top + text.bottom - box.top - box.bottom,
          ].every((difference) => Math.abs(difference) <= 2),
        },
      ];
    }),
  );
}

const heights = { small: 34, medium: 42, large: 48 };
const badges = { small: 18, medium: 20, large: 24 };
const texts = { small: "14px", medium: "14px", large: "16px" };

test("a count badge is a circle that widens only for a longer count, and a trigger keeps its height whatever is picked", async () => {
  for (const [entry, stylesheet] of Object.entries(stylesheets)) {
    const css = await stylesheet();
    const actual = await withPage(css, "", {}, (page) =>
      page.evaluate(readBadges),
    );
    const wide = {};
    const expected = {};
    for (const control of ["select", "combobox"])
      for (const [size, height] of Object.entries(heights)) {
        const badge = badges[size];
        const text = texts[size];
        const name = (count) => `${control} ${size} ${count}`;
        const circle = { height, badge: [badge, badge], text, centred: true };
        // With nothing picked, Select counts 0 and Combobox shows its
        // placeholder
        expected[name(0)] = control === "select" ? circle : { height };
        expected[name(1)] = circle;
        // Its width follows the font, so only its least is known
        const width = actual[name(12)].badge?.[0];
        wide[name(12)] = width >= badge && width < badge * 1.6;
        expected[name(12)] = {
          height,
          badge: [width, badge],
          text,
          centred: true,
        };
      }
    assert.deepEqual(actual, expected, entry);
    assert.deepEqual([...new Set(Object.values(wide))], [true], entry);
  }
});

// Runs in the page: the tick's circle and mark, and the probes' colours
function readTick() {
  const marks = document.querySelectorAll("[role=option] svg path");
  const [circle, mark] = [...marks].map((path) => getComputedStyle(path).fill);
  const [black, white] = [...document.querySelectorAll("i")].map(
    (probe) => getComputedStyle(probe).color,
  );
  const system = (colour) => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.cssText = `forced-color-adjust:none;color:${colour}`;
    return getComputedStyle(probe).color;
  };
  return {
    marks: marks.length,
    circle,
    mark,
    black,
    white,
    canvasText: system("CanvasText"),
    canvas: system("Canvas"),
  };
}

test("a picked option's tick is a `txt-black-900` circle with a `txt-white` mark, and CanvasText on Canvas in forced colours", async () => {
  for (const [entry, stylesheet] of Object.entries(stylesheets)) {
    const css = await stylesheet();
    for (const view of ["#select", "#combobox"])
      for (const theme of ["light", "dark"])
        for (const forcedColors of ["none", "active"]) {
          // Forced colours keep the page's theme, so take the other Canvas
          const forced = forcedColors === "active";
          const colorScheme = theme === "dark" ? "light" : "dark";
          const tick = await withPage(
            css,
            view,
            forced ? { forcedColors, colorScheme } : {},
            async (page) => {
              await page.evaluate(
                (dark) =>
                  document.documentElement.classList.toggle("dark", dark),
                theme === "dark",
              );
              if (view === "#combobox") await page.click("button");
              await page.waitForSelector("[role=option] svg");
              return page.evaluate(readTick);
            },
          );
          const name = `${entry}: ${view}, ${theme}, forced ${forcedColors}`;
          assert.equal(tick.marks, 2, name);
          assert.notEqual(tick.circle, tick.mark, name);
          assert.deepEqual(
            [tick.circle, tick.mark],
            forced ? [tick.canvasText, tick.canvas] : [tick.black, tick.white],
            name,
          );
        }
  }
});
