// Multistep's two layouts, in Chromium: a row of steps from `md:` up, and
// below it the current step alone over a bar for each. What it tells a screen
// reader is multistep.test.ts's, in the react package.
//
// The page is multistep.page.jsx: the React component itself, bundled with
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
  new URL("./multistep.page.jsx", import.meta.url),
);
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
      define: { ...registryDefine, "process.env.NODE_ENV": '"production"' },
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

// Runs `use` on the page, `width` wide
async function withPage(width, use, show = "") {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    await page.route("**/*", (route) =>
      route.fulfill({ contentType: "text/html", body: html }),
    );
    await page.goto(`http://test.local/?show=${show}`);
    await page.locator("#root > *").first().waitFor();
    await use(page);
  } finally {
    await context.close();
  }
}

// The box of each element, in the page's pixels
const boxes = (locator) =>
  locator.evaluateAll((elements) =>
    elements.map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height, right: x + width, bottom: y + height };
    }),
  );
// Whether a person sees the text: what's painted at its middle is its own
const seen = (page, text) =>
  page.getByText(text, { exact: true }).evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { x, y, width, height } = range.getBoundingClientRect();
    if (width < 2 || height < 2) return false;
    const painted = document.elementFromPoint(x + width / 2, y + 2);
    return element === painted || element.contains(painted);
  });
const nearly = (a, b) => assert.ok(Math.abs(a - b) <= 1, `${a} is not ${b}`);

const titles = [
  "Account",
  "Your details and those of everyone in your household",
  "Documents",
  "Review",
];

test("From md: up, every step shows in one row, its title under its number", () =>
  withPage(768, async (page) => {
    for (const title of titles)
      assert.equal(await seen(page, title), true, title);
    assert.equal(await page.getByText("Step 2 of 4").isVisible(), false);

    const items = await boxes(page.getByRole("listitem"));
    for (const item of items) {
      nearly(item.y, items[0].y);
      nearly(item.width, items[0].width);
    }
    const numbers = await boxes(
      page.locator("li > [aria-hidden] > :first-child"),
    );
    for (const [index, title] of titles.entries()) {
      nearly(numbers[index].width, 32);
      nearly(numbers[index].x, items[index].x);
      const [text] = await boxes(page.getByText(title, { exact: true }));
      assert.ok(text.y >= numbers[index].bottom);
      // A long title wraps in its own column
      assert.ok(text.right <= items[index].right + 1, title);
    }
    // A link's text sits as plain text does
    const top = async (text) => (await boxes(page.getByText(text)))[0];
    const [link, text] = [await top("Account"), await top("Documents")];
    nearly(link.y, text.y);
    nearly(link.height, text.height);
  }));

test("From md: up, a press anywhere on a completed step goes back to it", () =>
  withPage(768, async (page) => {
    const item = page.getByRole("listitem").first();
    await item.click({ position: { x: 10, y: 10 } });
    assert.equal(new URL(page.url()).hash, "#account");
  }));

for (const width of [320, 767])
  test(`At ${width}px, only the current step's title shows, over a bar for each`, () =>
    withPage(width, async (page) => {
      const [, current, ...upcoming] = titles;
      assert.equal(await seen(page, "Step 2 of 4"), true);
      assert.equal(await seen(page, current), true);
      assert.equal(await seen(page, "As on your MyKad"), true);
      for (const text of ["Account", "Your email and password", ...upcoming])
        assert.equal(await seen(page, text), false, text);
      // A screen reader still has them
      const read = await page.getByRole("list").ariaSnapshot();
      for (const title of titles) assert.ok(read.includes(title), title);

      const [list] = await boxes(page.getByRole("list"));
      const [title] = await boxes(page.getByText(current, { exact: true }));
      nearly(title.x, list.x);
      const bars = await boxes(
        page.locator("li > [aria-hidden] > :last-child"),
      );
      assert.equal(bars.length, 4);
      nearly(bars[0].x, list.x);
      nearly(bars[3].right, list.right);
      for (const bar of bars) {
        nearly(bar.height, 4);
        nearly(bar.y, bars[0].y);
        nearly(bar.width, bars[0].width);
        assert.ok(bar.y >= title.bottom);
      }
      // The title has the whole width, not its own column's
      assert.ok(title.right > bars[1].right || title.height < 30);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }));

test("Below md:, a completed step's bar goes back to it", () =>
  withPage(375, async (page) => {
    const link = page.getByRole("link", { name: "Account" });
    const [target] = await boxes(link);
    // WCAG 2.5.8's least target
    assert.ok(target.width >= 24 && target.height >= 24);
    const [bar] = await boxes(page.locator("li > [aria-hidden] > :last-child"));
    nearly(target.x, bar.x);
    nearly(target.width, bar.width);
    nearly(target.y + target.height / 2, bar.y + bar.height / 2);

    const ring = () =>
      link.evaluate((element) => getComputedStyle(element).boxShadow);
    const unfocused = await ring();
    await page.keyboard.press("Tab");
    assert.equal(
      await link.evaluate((element) => element === document.activeElement),
      true,
    );
    assert.notEqual(await ring(), unfocused);
    await page.mouse.click(bar.x + bar.width / 2, bar.y + bar.height / 2);
    await page.waitForURL(({ hash }) => hash === "#account");
  }));

// An invalid step is danger's colour, whether the person is past it or on it
for (const [width, part] of [
  [768, ":first-child"],
  [375, ":last-child"],
])
  test(`At ${width}px, an invalid step takes the danger colour`, () =>
    withPage(
      width,
      async (page) => {
        const colours = await page
          .locator(`li > [aria-hidden] > ${part}`)
          .evaluateAll((parts) =>
            parts.map((part) => getComputedStyle(part).borderTopColor),
          );
        const danger = await page.evaluate(() => {
          const probe = document.body.appendChild(document.createElement("i"));
          probe.className = "bg-danger-600";
          return getComputedStyle(probe).backgroundColor;
        });
        assert.deepEqual(
          colours.map((colour) => colour === danger),
          // Below `md:`, the bars fill up to the current step, invalid or not
          [true, false, true, false, width === 768],
        );
        // Its icon shows at both widths, and tells it without the colour
        assert.deepEqual(
          await page
            .locator("li")
            .evaluateAll((items) =>
              items.map(
                (item) =>
                  item.querySelector("svg")?.getBoundingClientRect().width,
              ),
            ),
          [16, width === 768 ? 16 : 0, 16, undefined, 16],
        );
      },
      "invalid",
    ));
