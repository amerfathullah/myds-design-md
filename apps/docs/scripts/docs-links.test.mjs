// Links in the docs' pages once led to the other language, to the top of a
// page instead of a section of it (#358), or to upstream's code and Storybook
// (#343). So this holds each link to a docs page to a page, and a section,
// that exist in its own page's language, and each Source button to a file in
// this repository.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import { getTableOfContents } from "fumadocs-core/content/toc";

import { docsHref } from "../lib/docs-href.ts";
import { pages } from "./docs-pages.mjs";

// The places in a page a link can lead to: its headings, by the ids the site
// gives them, and each `<a name>`
const sectionIds = (source) => [
  ...getTableOfContents(
    source
      .match(/^[ \t]*#{1,6} .+$/gm)
      .map((heading) => heading.trim())
      .join("\n\n"),
  ).map(({ url }) => url.slice(1)),
  ...[...source.matchAll(/<a name="([^"]+)"/g)].map(([, name]) => name),
];

// The page at `url` in `lang`, or in English if it has no other
const pageAt = (url, lang) =>
  pages.find((page) => page.url === url && page.lang === lang) ??
  pages.find((page) => page.url === url && page.lang === "en");

// Each page's links. A Preview's own `href="#…"` only shows what a link looks
// like.
const links = pages.flatMap(({ file, lang, url, source }) =>
  [...source.matchAll(/\]\(<?([^)>\s]+)>?\)|\bhref="([^#"][^"]*)"/g)].map(
    ([, markdown, attribute]) => ({
      file,
      href: docsHref(markdown ?? attribute, lang),
      base: `http://docs.test/${lang}${url}`,
    }),
  ),
);

test("a link to a docs page keeps the page's language", () => {
  assert.equal(
    docsHref("/docs/develop/toast#a", "ms"),
    "/ms/docs/develop/toast#a",
  );
  assert.equal(docsHref("/docs", "en"), "/en/docs");
  for (const href of [
    "/docsearch",
    "/en/docs/develop",
    "./select#a",
    "#a",
    "https://design.digital.gov.my/docs/",
    undefined,
  ])
    assert.equal(docsHref(href, "ms"), href);
});

test("each link to a docs page leads to a page, and a section, that exist", () => {
  const broken = [];
  let checked = 0;
  for (const { file, href, base } of links) {
    const { origin, pathname, hash } = new URL(href, base);
    const [, lang, url] = /^\/(en|ms)(\/docs.*?)\/?$/.exec(pathname) ?? [];
    if (origin !== "http://docs.test" || !url) continue;
    checked++;
    const page = pageAt(url, lang);
    if (
      !page ||
      (hash && !sectionIds(page.source).includes(decodeURI(hash.slice(1))))
    )
      broken.push(`${file}: ${href}`);
  }
  assert.ok(checked >= 50, `found only ${checked} links`);
  assert.deepEqual(broken, []);
});

const repository = "https://github.com/amerfathullah/myds-design-md/blob/main/";
// Each page's Quicklinks, as the links they hold
const quicklinks = new Map(
  pages.flatMap(({ file, source }) => {
    const blocks = [...source.matchAll(/<Quicklinks\b[\s\S]*?\/>/g)];
    return blocks.length
      ? [[file, blocks.flatMap(([block]) => block.match(/https?:[^"\s]+/g))]]
      : [];
  }),
);

test("each page's Quicklinks hold only a link to its code in this repository", () => {
  assert.ok(quicklinks.size >= 84, `found only ${quicklinks.size}`);
  const wrong = [];
  for (const [file, urls] of quicklinks) {
    const [url] = urls;
    if (
      urls.length !== 1 ||
      !url.startsWith(repository) ||
      !fs.existsSync(
        new URL(`../../../${url.slice(repository.length)}`, import.meta.url),
      )
    )
      wrong.push(`${file}: ${urls.join(" ")}`);
  }
  assert.deepEqual(wrong, []);
});

test("each Malay page's Quicklinks are its English page's", () => {
  for (const [file, urls] of quicklinks)
    if (file.endsWith(".ms.mdx"))
      assert.deepEqual(urls, quicklinks.get(file.replace(".ms.", ".")), file);
});
