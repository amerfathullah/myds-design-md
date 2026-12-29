// The classes the preset gives for the guideline's foundations, in Chromium:
// Poppins headings, the Rich Text Format scale, the 12-8-4 grid and its
// container widths, and the `[type].[duration]` motion tokens. The numbers
// are the guideline's (apps/docs/content/docs/design/(foundation)).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { chromium } from "playwright";

import { compile, compileFull } from "./compile.mjs";
import { measure } from "./measure.mjs";

// The scale of an article: each tag's size and line height, and the space
// under it
const scale = {
  h1: ["30px", "38px", "12px"],
  h2: ["24px", "32px", "12px"],
  h3: ["20px", "28px", "12px"],
  h4: ["18px", "26px", "12px"],
  h5: ["16px", "24px", "12px"],
  h6: ["14px", "20px", "12px"],
  p: ["16px", "28px", "28px"],
};
const headings = Object.keys(scale).slice(0, 6);

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

async function withPage(css, body, use, options) {
  const page = await browser.newPage(options);
  try {
    await page.setContent(
      `<!doctype html><html><head><style>${css}</style></head><body>${body}</body></html>`,
    );
    return await use(page);
  } finally {
    await page.close();
  }
}

const family = (page, selector) =>
  page
    .locator(selector)
    .evaluate((element) => getComputedStyle(element).fontFamily.split(",")[0]);

test("on either entry, h1 to h6 are Poppins, and a font class on one wins", async () => {
  const sources = `@source inline("font-body font-sans");`;
  for (const css of [await compile(sources), await compileFull(sources)])
    await withPage(
      css,
      headings.map((tag) => `<${tag}>a</${tag}>`).join("") +
        `<h2 id="body" class="font-body">a</h2><h2 id="sans" class="font-sans">a</h2><p>a</p>`,
      async (page) => {
        for (const tag of headings)
          assert.equal(await family(page, `${tag}:not([class])`), "Poppins");
        for (const other of ["#body", "#sans", "p"])
          assert.equal(await family(page, other), "Inter");
      },
    );
});

test("rich-text gives an article the Rich Text Format scale, all in Inter", async () => {
  const css = await compile(`@source inline("rich-text text-body-sm");`);
  await withPage(
    css,
    `<article class="rich-text">
      ${Object.keys(scale)
        .map((tag) => `<${tag}>a</${tag}>`)
        .join("")}
      <ul><li id="first">a</li><li>b<ul id="nested"><li>c</li></ul></li></ul>
      <h2 id="small" class="text-body-sm">a</h2><p id="last">a</p>
    </article>`,
    async (page) => {
      const read = (selector) =>
        page
          .locator(selector)
          .first()
          .evaluate((element) => {
            const style = getComputedStyle(element);
            return [style.fontSize, style.lineHeight, style.marginBottom];
          });
      for (const [tag, values] of Object.entries(scale)) {
        assert.deepEqual(await read(tag), values, tag);
        assert.equal(await family(page, `${tag} >> nth=0`), "Inter", tag);
      }
      assert.equal((await read("#first"))[2], "6px");
      assert.equal(
        await page
          .locator("#nested")
          .evaluate((list) => getComputedStyle(list).marginTop),
        "6px",
      );
      assert.equal((await read("ul"))[2], "28px");
      // Nothing under the last block, and a class on an element wins
      assert.equal((await read("#last"))[2], "0px");
      assert.deepEqual((await read("#small")).slice(0, 2), ["14px", "20px"]);
    },
  );
});

test("text-rich-* are the Rich Text Format sizes", async () => {
  const names = Object.keys(scale).map((tag) => `text-rich-${tag}`);
  const measured = await measure(
    await compile(`@source inline("${names.join(" ")}");`),
    names.map((utility) => ({ utility, props: ["fontSize", "lineHeight"] })),
  );
  for (const [tag, [fontSize, lineHeight]] of Object.entries(scale))
    assert.deepEqual(measured[`text-rich-${tag}`].light, {
      fontSize,
      lineHeight,
    });
});

test("page-container and page-grid follow the 12-8-4 grid at each tier", async () => {
  const css = await compile(
    `@source inline("page-container page-grid tablet:opacity-50 desktop:opacity-0 max-tablet:invisible");`,
  );
  const tiers = [
    // [window, columns, gap, edge, `tablet:` and `desktop:`, `max-tablet:`]
    [393, 4, "18px", "18px", "1", "hidden"],
    [767, 4, "18px", "18px", "1", "hidden"],
    [768, 8, "24px", "24px", "0.5", "visible"],
    [1023, 8, "24px", "24px", "0.5", "visible"],
    [1024, 12, "24px", "24px", "0", "visible"],
    [1600, 12, "24px", "24px", "0", "visible"],
  ];
  for (const [width, columns, gap, edge, opacity, visibility] of tiers)
    await withPage(
      css,
      `<main class="page-container"><div class="page-grid tablet:opacity-50 desktop:opacity-0 max-tablet:invisible">a</div></main>`,
      async (page) => {
        const found = await page.evaluate(() => {
          const main = document.querySelector("main");
          const grid = getComputedStyle(main.firstElementChild);
          return [
            grid.gridTemplateColumns.split(" ").length,
            grid.columnGap,
            getComputedStyle(main).paddingLeft,
            grid.opacity,
            grid.visibility,
            main.getBoundingClientRect().width,
          ];
        });
        assert.deepEqual(
          found,
          [columns, gap, edge, opacity, visibility, Math.min(width, 1280)],
          `at ${width}px`,
        );
      },
      // Without the page's own 8px margin, which preflight clears
      { viewport: { width, height: 600 } },
    );
});

test("max-w-content, -article and -media are the guideline's container widths", async () => {
  const utilities = ["max-w-content", "max-w-article", "max-w-media"];
  const measured = await measure(
    await compile(`@source inline("${utilities.join(" ")}");`),
    utilities.map((utility) => ({ utility, props: ["maxWidth"] })),
  );
  assert.deepEqual(
    utilities.map((utility) => measured[utility].light.maxWidth),
    ["1280px", "640px", "740px"],
  );
});

test("a breakpoint or container width in the app's own @theme wins", async () => {
  const css = await compile(`@source inline("max-w-content tablet:flex");`, {
    before:
      "@theme { --container-content: 70rem; --breakpoint-tablet: 40rem; }",
  });
  assert.match(css, /--container-content: 70rem/);
  assert.match(css, /@media \(width >= 40rem\)/);
});

test("motion-* set a guideline token's duration and easing together", async () => {
  const easings = {
    linear: "linear",
    easeout: "cubic-bezier(0, 0, 0.58, 1)",
    easeoutback: "cubic-bezier(0.4, 1.4, 0.2, 1)",
  };
  const durations = { short: "0.2s", medium: "0.4s", long: "0.6s", 1000: "1s" };
  const expected = Object.fromEntries([
    ["motion-instant", { transitionDuration: "0s" }],
    ...Object.entries(easings).flatMap(([type, easing]) =>
      Object.entries(durations).map(([name, duration]) => [
        `motion-${type}-${name}`,
        { transitionDuration: duration, transitionTimingFunction: easing },
      ]),
    ),
  ]);
  const css = await compile(
    `@source inline("transition ${Object.keys(expected).join(" ")}");`,
  );
  // With `transition` too, whose own duration and easing they replace
  const measured = await measure(
    css,
    Object.entries(expected).map(([utility, values]) => ({
      utility: `transition ${utility}`,
      props: Object.keys(values),
    })),
  );
  for (const [utility, values] of Object.entries(expected))
    assert.deepEqual(measured[`transition ${utility}`].light, values, utility);
});

test("motion-* don't reach a child's own transition", async () => {
  const css = await compile(
    `@source inline("transition motion-easeoutback-long");`,
  );
  await withPage(
    css,
    `<div class="transition motion-easeoutback-long"><p class="transition">a</p></div>`,
    async (page) => {
      const style = await page.locator("p").evaluate((element) => {
        const { transitionDuration, transitionTimingFunction } =
          getComputedStyle(element);
        return [transitionDuration, transitionTimingFunction];
      });
      assert.deepEqual(style, ["0.15s", "cubic-bezier(0.4, 0, 0.2, 1)"]);
    },
  );
});
