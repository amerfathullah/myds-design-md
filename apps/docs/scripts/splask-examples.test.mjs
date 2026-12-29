// The SPLaSK guide tells authors which `splwpk-*` tag goes on which component.
// SPLaSK's crawler finds a tag only by its exact name, on an element in the
// page's HTML, and a component that drops the attribute gives no error. So this
// holds both pages to JDN's list of tags, and renders their samples to check
// that each tag reaches the element JDN's manual asks for (#29).
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

import { contentDir, samples } from "./docs-pages.mjs";

const require = createRequire(import.meta.url);
const { ThemeProvider } = require("@amerfathullah/myds-react/hooks");

// The tags in JDN's "Manual Pengguna Tagging SPLaSK V2.0", in its order
const TAGS = [
  "splwpk-mobile-apps",
  "splwpk-multilang",
  "splwpk-sitemap",
  "splwpk-search-function",
  "splwpk-w3c",
  "splwpk-advanced-search-function",
  "splwpk-open-data",
  "splwpk-publication",
  "splwpk-broadcast",
  "splwpk-about-us",
  "splwpk-news",
  "splwpk-gov-policies",
  "splwpk-faq",
  "splwpk-client-charter",
  "splwpk-contact-details",
  "splwpk-online-services",
  "splwpk-electronic-archive",
  "splwpk-publicising",
  "splwpk-freedom",
  "splwpk-procurement",
  "splwpk-online-e-participation",
  "splwpk-privacy-policy",
  "splwpk-feedback-form",
];

// The manual asks for a timestamp with each of these
const TIMESTAMPED = [
  "splwpk-broadcast",
  "splwpk-about-us",
  "splwpk-news",
  "splwpk-gov-policies",
  "splwpk-faq",
  "splwpk-client-charter",
  "splwpk-contact-details",
  "splwpk-publicising",
];

// The element each sample puts a tag on, and the tag, in the pages' order
const EXPECTED = [
  ["a", "splwpk-sitemap"],
  ["button", "splwpk-multilang"],
  ["div", "splwpk-w3c"],
  ["div", "splwpk-faq"],
  ["div", "splwpk-faq"],
  ["a", "splwpk-sitemap"],
  ["a", "splwpk-privacy-policy"],
  ["h1", "splwpk-privacy-policy"],
  ["form", "splwpk-search-function"],
  ["form", "splwpk-feedback-form"],
];

// The HTML of a sample: its imports, then one element
function render(code) {
  const { outputText } = ts.transpileModule(
    code.replace(/^</m, "export default <"),
    {
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ESNext,
      },
    },
  );
  const module = { exports: {} };
  new Function("require", "exports", outputText)(require, module.exports);
  return renderToStaticMarkup(
    React.createElement(ThemeProvider, null, module.exports.default),
  );
}

for (const name of ["splask-compliance.mdx", "splask-compliance.ms.mdx"]) {
  const file = `develop/(getting-started)/${name}`;
  const source = fs.readFileSync(`${contentDir}${file}`, "utf8");
  const rows = [
    ...source.matchAll(/^\|\s*`(splwpk-[\w-]+)`\s*\|(.*)\|$/gm),
  ].map(([, tag, rest]) => ({ tag, rest }));

  test(`${name} lists each of JDN's tags once, in the manual's order`, () => {
    assert.deepEqual(
      rows.map(({ tag }) => tag),
      TAGS,
    );
  });

  test(`${name} names no tag JDN's manual doesn't have`, () => {
    const named = source.match(/splwpk-[a-z\d][a-z\d-]*/g) ?? [];
    assert.deepEqual(
      [...new Set(named)].filter((tag) => !TAGS.includes(tag)),
      [],
    );
  });

  test(`${name} asks for a timestamp with the tags that need one`, () => {
    assert.deepEqual(
      rows
        .filter(({ rest }) => rest.includes("`timestamp`"))
        .map(({ tag }) => tag),
      TIMESTAMPED,
    );
  });

  test(`${name}'s samples put each tag in the HTML, on the element it goes on`, () => {
    const elements = samples
      .filter((sample) => sample.file === file)
      .flatMap(({ code }) => render(code).match(/<\w[^>]*>/g) ?? []);

    const tagged = elements.flatMap((element) => {
      const [, type] = /^<(\w+)/.exec(element);
      return [...element.matchAll(/\s(splwpk-[\w-]+)="([^"]*)"/g)].map(
        ([, tag, value]) => {
          assert.equal(value, tag, "a tag's value is its name");
          if (TIMESTAMPED.includes(tag))
            assert.match(
              element,
              /\stimestamp="\d{4}-\d\d-\d\d \d\d:\d\d:\d\d"/,
            );
          return [type, tag];
        },
      );
    });
    assert.deepEqual(tagged, EXPECTED);
  });
}
