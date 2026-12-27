// A skip link moves focus to the page's `<main tabindex="-1">`, and Chromium
// drew its own focus outline around the whole of it until the next Tab (#424).
// MYDS's stylesheet hides that outline, by either entry, and only that one: a
// `<main>` Tab reaches, a table cell and any other element keep theirs, and an
// outline utility on the `<main>` wins.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { chromium } from "playwright";

import { compile, compileFull } from "./compile.mjs";

const targets = {
  main: '<main id="main" tabindex="-1">Content</main>',
  "tab stop": '<main id="tab-stop" tabindex="0">Content</main>',
  div: '<div id="div" tabindex="-1">Content</div>',
  styled:
    '<main id="styled" tabindex="-1" class="outline-2 outline-solid">Content</main>',
};
const classes = '@source inline("outline-2 outline-solid");';
const stylesheets = {
  "the Tailwind import": () => compile(classes),
  "full.css": () => compileFull(classes),
};

let browser;
before(async () => (browser = await chromium.launch()));
after(() => browser?.close());

// Follows a skip link to each target with the keyboard, on `css`. Returns
// whether focus moved there, whether it's `:focus-visible`, and its outline.
async function follow(css, forcedColors) {
  const page = await browser.newPage({ forcedColors });
  await page.setContent(
    `<!doctype html><html><head><style>${css}</style></head><body>${Object.values(targets).join("")}</body></html>`,
  );
  const read = {};
  for (const [name, html] of Object.entries(targets)) {
    const id = /id="([^"]+)"/.exec(html)[1];
    await page.evaluate((id) => {
      document.querySelector("a")?.remove();
      const link = document.createElement("a");
      link.href = `#${id}`;
      link.textContent = "Skip to main content";
      document.body.prepend(link);
      link.focus();
    }, id);
    await page.keyboard.press("Enter");
    read[name] = await page.evaluate((id) => {
      const target = document.getElementById(id);
      return {
        focused: document.activeElement === target,
        visible: target.matches(":focus-visible"),
        outline: getComputedStyle(target).outlineStyle,
      };
    }, id);
  }
  await page.close();
  return read;
}

for (const [entry, stylesheet] of Object.entries(stylesheets))
  for (const forcedColors of ["none", "active"])
    test(`on ${entry}, only a skip link's <main> has no outline, with forced colours ${forcedColors}`, async () => {
      const at = (outline) => ({ focused: true, visible: true, outline });
      assert.deepEqual(await follow(await stylesheet(), forcedColors), {
        main: at("none"),
        "tab stop": at("auto"),
        div: at("auto"),
        styled: at("solid"),
      });
    });
