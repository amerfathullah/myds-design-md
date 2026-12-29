// ProgressBar in Chromium: how much of its track it fills, that each variant's
// fill shows on the track, how it moves, and that it still shows under forced
// colours. The unit tests check what it tells assistive technology.
//
// The page is progress-bar.page.jsx: the React component itself, bundled with
// esbuild, on the stylesheet the Tailwind import compiles for full.css's
// sources.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium } from "playwright";

import { registryDefine } from "../../react/registry-define.mjs";
import { compile, fullCssSources } from "./compile.mjs";

const pageSource = fileURLToPath(
  new URL("./progress-bar.page.jsx", import.meta.url),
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
  html = `<!doctype html><html><head><style>${css}</style></head><body class="bg-bg-white"><div id="root" class="p-6"></div><script>${script}</script></body></html>`;
  browser = await chromium.launch();
});
after(() => browser?.close());

// Runs `use` on the page, in a context with `options`. Nothing logs an error
// or a warning.
async function withPage(use, options = { reducedMotion: "reduce" }) {
  const context = await browser.newContext(options);
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const logged = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()))
        logged.push(message.text());
    });
    page.on("pageerror", (error) => logged.push(String(error)));
    await page.setContent(html);
    await page.getByRole("progressbar").first().waitFor();
    await use(page);
    assert.deepEqual(logged, []);
  } finally {
    await context.close();
  }
}

const bar = (page, name) =>
  page.getByRole("progressbar", { name, exact: true });

// Where the fill lies on its track, in px from the track's left edge
const fill = (track) =>
  track.evaluate((element) => {
    const outer = element.getBoundingClientRect();
    const inner = element.firstElementChild.getBoundingClientRect();
    return {
      left: Math.round(inner.left - outer.left),
      width: Math.round(inner.width),
      height: inner.height,
    };
  });

// The track's and its fill's colours, each as [r, g, b], and their contrast
const colours = (track) =>
  track.evaluate((element) => {
    const context = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    const [outer, inner] = [element, element.firstElementChild].map((node) => {
      context.fillStyle = getComputedStyle(node).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
    });
    const luminance = (colour) => {
      const [r, g, b] = colour.map((channel) => {
        const c = channel / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const [dark, light] = [luminance(outer), luminance(inner)].sort(
      (a, b) => a - b,
    );
    return { outer, inner, contrast: (light + 0.05) / (dark + 0.05) };
  });

test("the fill covers the value's share of the track, from its left", () =>
  withPage(async (page) => {
    assert.deepEqual(await fill(bar(page, "Default")), {
      left: 0,
      width: 120,
      height: 8,
    });
    assert.deepEqual(await fill(bar(page, "Files")), {
      left: 0,
      width: 75,
      height: 4,
    });
    assert.equal((await fill(bar(page, "None"))).width, 0);
    assert.equal((await fill(bar(page, "All"))).width, 200);
  }));

// The colour a token gives a surface, as [r, g, b]
const token = (page, name) =>
  page.evaluate((name) => {
    const [r, g, b] = getComputedStyle(document.documentElement)
      .getPropertyValue(`--${name}`)
      .match(/\d+/g)
      .map(Number);
    return [r, g, b];
  }, name);

for (const theme of ["light", "dark"])
  test(`each variant's fill is its token, and 3:1 or more on the track, in ${theme}`, () =>
    withPage(async (page) => {
      await page.evaluate(
        (dark) => document.documentElement.classList.toggle("dark", dark),
        theme === "dark",
      );
      const track = await token(page, "bg-washed-active");
      for (const [name, fill] of Object.entries({
        Default: "bg-primary-600",
        primary: "bg-primary-600",
        success: "bg-success-700",
        warning: "bg-warning-700",
        danger: "bg-danger-700",
      })) {
        const { outer, inner, contrast } = await colours(bar(page, name));
        assert.deepEqual(outer, track);
        assert.deepEqual(inner, await token(page, fill), name);
        assert.ok(contrast >= 3, `${name} is ${contrast.toFixed(2)}:1`);
      }
    }));

// The fill's left edge now, and again after `ms`
const twice = async (page, track, ms) => {
  const first = await fill(track);
  await page.waitForTimeout(ms);
  return [first, await fill(track)];
};

test("an unknown amount's segment slides along the track", () =>
  withPage(
    async (page) => {
      const track = bar(page, "Unknown");
      const [first, second] = await twice(page, track, 200);
      assert.equal(first.width, 80);
      assert.notEqual(first.left, second.left);
    },
    { reducedMotion: "no-preference" },
  ));

// At the track's left it would look like 40% done
test("under reduced motion, the segment stays in the middle", () =>
  withPage(async (page) => {
    const still = { left: 60, width: 80, height: 8 };
    const seen = await twice(page, bar(page, "Unknown"), 200);
    assert.deepEqual(seen, [still, still]);
  }));

test("a new value moves the fill over 400ms, or at once under reduced motion", async () => {
  const move = async (page) => {
    await page.getByRole("button", { name: "Move" }).click();
    return bar(page, "Moving").evaluate((element) => {
      const moving = element.firstElementChild.getAnimations();
      return moving.map(
        (animation) => animation.effect.getComputedTiming().duration,
      );
    });
  };
  await withPage(
    async (page) => {
      assert.deepEqual(await move(page), [400]);
      await page.waitForTimeout(500);
      assert.equal((await fill(bar(page, "Moving"))).width, 160);
    },
    { reducedMotion: "no-preference" },
  );
  await withPage(async (page) => {
    assert.deepEqual(await move(page), []);
    assert.equal((await fill(bar(page, "Moving"))).width, 160);
  });
});

// Else the segment, 80px wide, would shrink into it, as if the task went back
test("the first known amount shows at once", () =>
  withPage(
    async (page) => {
      await page.getByRole("button", { name: "Start" }).click();
      assert.equal((await fill(bar(page, "Starting"))).width, 20);
    },
    { reducedMotion: "no-preference" },
  ));

test("under forced colours, the fill shows on the track, and an outline shows the track", () =>
  withPage(
    async (page) => {
      const track = bar(page, "Default");
      const { contrast } = await colours(track);
      assert.ok(contrast >= 3, `the fill is ${contrast.toFixed(2)}:1`);
      const outline = await track.evaluate((element) => {
        const { outlineStyle, outlineWidth } = getComputedStyle(element);
        return { outlineStyle, outlineWidth };
      });
      assert.deepEqual(outline, { outlineStyle: "solid", outlineWidth: "1px" });
    },
    { reducedMotion: "reduce", forcedColors: "active" },
  ));
