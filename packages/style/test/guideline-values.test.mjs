// The sizes, corners, limits and motion that the library takes from the design
// guideline (ADR-0026), as Chromium lays them out: Button's and Tag's corners
// and Button's icons, how wide a dialog and a toast get, the overlay's colour,
// where search results start to scroll, a sorted column's underline, and how a
// toast slides in and out.
//
// The page is guideline-values.page.jsx: the React components themselves,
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
  new URL("./guideline-values.page.jsx", import.meta.url),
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
      define: { ...registryDefine, "process.env.NODE_ENV": '"development"' },
      logLevel: "silent",
    }),
    compile(
      `${fullCssSources()}\n@source inline("max-h-[200px] sm:max-w-[700px]");`,
    ),
  ]);
  css = compiled;
  script = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");
  browser = await chromium.launch();
});
after(() => browser?.close());

const still =
  "*,::before,::after{transition:none!important;animation:none!important}";

// Opens `scenario` in a window `width` wide, waits for `selector`, and returns
// what `use` returns. `props` become the page's globals.
async function withPage(
  scenario,
  selector,
  use,
  { width = 1280, moving = false, ...props } = {},
) {
  const context = await browser.newContext({
    viewport: { width, height: 768 },
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setContent(
      `<!doctype html><html lang="ms"><head><style>${css}${moving ? "" : still}</style></head><body><div id="root"></div><script>Object.assign(window, ${JSON.stringify({ scenario, ...props })})</script><script>${script}</script></body></html>`,
    );
    const element = page.locator(selector);
    await element.first().waitFor();
    const result = await use(element, page);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await context.close();
  }
}

const width = (element) =>
  element.evaluate((node) => node.getBoundingClientRect().width);

test("a small Button has 6px corners and a larger one 8px, its icon is 16, 20 or 24px, and a default Tag has 6px corners", async () => {
  const actual = await withPage("controls", "[data-size]", (rows) =>
    rows.evaluateAll((nodes) =>
      Object.fromEntries(
        nodes.map((row) => {
          const radius = (node) => getComputedStyle(node).borderTopLeftRadius;
          const [button, iconOnly, tag] = row.children;
          return [
            row.dataset.size,
            {
              button: radius(button),
              iconOnly: radius(iconOnly),
              icon: button.querySelector("svg").getBoundingClientRect().width,
              tag: radius(tag),
            },
          ];
        }),
      ),
    ),
  );
  assert.deepEqual(actual, {
    small: { button: "6px", iconOnly: "6px", icon: 16, tag: "6px" },
    medium: { button: "8px", iconOnly: "8px", icon: 20, tag: "6px" },
    large: { button: "8px", iconOnly: "8px", icon: 24, tag: "6px" },
  });
});

test("a Dialog stops at 512px, a `large` one at 800px and an AlertDialog at 400px, 18px or more from a narrower window's sides", async () => {
  const actual = {};
  await Promise.all(
    ["dialog", "large", "alert"].map(async (scenario) => {
      actual[scenario] = await Promise.all(
        [390, 640, 820, 1280].map((window) =>
          withPage(scenario, "[role$=dialog]", width, { width: window }),
        ),
      );
    }),
  );
  assert.deepEqual(actual, {
    dialog: [354, 512, 512, 512],
    large: [354, 604, 784, 800],
    alert: [354, 400, 400, 400],
  });
});

test("a `max-w-*` in a dialog's `className` still sets its width", async () => {
  for (const scenario of ["dialog", "large", "alert"])
    assert.equal(
      await withPage(scenario, "[role$=dialog]", width, {
        className: "sm:max-w-[700px]",
      }),
      700,
      scenario,
    );
});

test("an AlertDialog's text wraps clear of its close cross, however narrow the window", async () => {
  for (const window of [320, 1280]) {
    const overlaps = await withPage(
      "alert",
      "[role=alertdialog]",
      (dialog) =>
        dialog.evaluate((node) => {
          const cross = node.querySelector("button").getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(node.querySelector("h2"));
          const lines = [...range.getClientRects()];
          return lines.filter(
            ({ right, top, bottom }) =>
              right > cross.left && top < cross.bottom && bottom > cross.top,
          ).length;
        }),
      { width: window },
    );
    assert.equal(overlaps, 0, `at ${window}px`);
  }
});

test("a dialog's overlay is black at 50%, in both themes", async () => {
  const colours = await withPage("dialog", "[role=dialog]", (_, page) =>
    page.evaluate(() =>
      ["", "dark"].map((theme) => {
        document.documentElement.className = theme;
        const overlay =
          document.querySelector("[role=dialog]").previousElementSibling;
        return getComputedStyle(overlay).backgroundColor;
      }),
    ),
  );
  assert.deepEqual(colours, ["rgba(0, 0, 0, 0.5)", "rgba(0, 0, 0, 0.5)"]);
});

test("a toast is 300px to 600px wide from `md:` up, by its text, and spans a narrower window", async () => {
  const read = (window, text) =>
    withPage("toasts", "ol > li", width, { width: window, text });
  const [short, long] = [
    "Disimpan",
    "Permohonan anda telah dihantar. ".repeat(9),
  ];
  assert.deepEqual(
    {
      390: [await read(390, short), await read(390, long)],
      768: [await read(768, short), await read(768, long)],
      1280: [await read(1280, short), await read(1280, long)],
    },
    { 390: [354, 354], 768: [300, 600], 1280: [300, 600] },
  );
});

// A toast's `name` animation, once it runs: its duration and easing, and how
// far across and down it moves the toast at its start and 1ms before its end,
// in shares of the toast's own size
async function slide(page, name) {
  const animation = await page.waitForFunction(
    (name) =>
      document
        .querySelector("ol > li")
        ?.getAnimations()
        .find(({ animationName }) => animationName === name),
    name,
  );
  return animation.evaluate((animation) => {
    const { target } = animation.effect;
    const { duration } = animation.effect.getComputedTiming();
    const { animationTimingFunction: easing } = getComputedStyle(target);
    animation.pause();
    const [from, to] = [0, duration - 1].map((time) => {
      animation.currentTime = time;
      const { m41, m42 } = new DOMMatrix(getComputedStyle(target).transform);
      return [m41 / target.offsetWidth, m42 / target.offsetHeight].map(
        // Without `-0`
        (share) => Math.round(share) + 0,
      );
    });
    animation.play();
    return { duration, easing, from, to };
  });
}
const timing = { duration: 400, easing: "cubic-bezier(0.4, 1.4, 0.2, 1)" };

test("a toast slides up into place and back down, over 400ms with easeoutback, at every width", async () => {
  for (const width of [390, 1280])
    assert.deepEqual(
      await withPage(
        "toasts",
        "ol > li",
        async (_, page) => {
          const enter = await slide(page, "enter");
          await page.getByRole("button", { name: "Tutup" }).click();
          return { enter, exit: await slide(page, "exit") };
        },
        { width, moving: true, text: "Disimpan" },
      ),
      {
        enter: { ...timing, from: [0, 1], to: [0, 0] },
        exit: { ...timing, from: [0, 0], to: [0, 1] },
      },
      `at ${width}px`,
    );
});

test("a toast swiped away goes on to the right, not down", async () => {
  const exit = await withPage(
    "toasts",
    "ol > li",
    async (toast, page) => {
      await toast.evaluate((node) =>
        Promise.all(node.getAnimations().map(({ finished }) => finished)),
      );
      const { x, y, height } = await toast.boundingBox();
      await page.mouse.move(x + 20, y + height / 2);
      await page.mouse.down();
      await page.mouse.move(x + 140, y + height / 2, { steps: 6 });
      await page.mouse.up();
      return slide(page, "exit");
    },
    { moving: true, text: "Disimpan" },
  );
  assert.deepEqual(exit, { ...timing, from: [0, 0], to: [1, 0] });
});

test("search results scroll past 400px, or past the list's own `max-h-*`, and a short list doesn't", async () => {
  const read = (results, className) =>
    withPage(
      "search",
      "[role=listbox]",
      (list) =>
        list.evaluate((node) => ({
          height: node.clientHeight > 100 ? node.clientHeight : "short",
          scrolls: node.scrollHeight > node.clientHeight,
        })),
      { results, className },
    );
  assert.deepEqual(
    [await read(30), await read(2), await read(30, "max-h-[200px]")],
    [
      { height: 400, scrolls: true },
      { height: "short", scrolls: false },
      { height: 200, scrolls: true },
    ],
  );
});

test("every sorted column's header keeps its underline, and loses it once the sort is cleared", () =>
  withPage("table", "th", async (headers, page) => {
    const underlined = () =>
      headers.evaluateAll((nodes) => {
        const probe = document.createElement("i");
        probe.className = "border-otl-primary-300";
        document.body.append(probe);
        const colour = getComputedStyle(probe).borderBottomColor;
        probe.remove();
        return nodes.map(
          (node) => getComputedStyle(node).borderBottomColor === colour,
        );
      });
    // Sorts, then moves the pointer off the headers, whose hover underlines too
    const sort = async (name, options) => {
      await page
        .getByRole("button", { name: `Sort by ${name}` })
        .click(options);
      await page.mouse.move(600, 700);
    };
    const seen = [await underlined()];
    await sort("nama");
    seen.push(await underlined());
    await sort("negeri", { modifiers: ["Shift"] });
    seen.push(await underlined());
    await sort("umur");
    seen.push(await underlined());
    await sort("umur");
    await sort("umur");
    seen.push(await underlined());
    assert.deepEqual(seen, [
      [false, false, false],
      [true, false, false],
      [true, false, true],
      [false, true, false],
      [false, false, false],
    ]);
  }));
