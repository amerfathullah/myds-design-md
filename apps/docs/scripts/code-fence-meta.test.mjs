import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { parseCodeBlockAttributes } from "fumadocs-core/mdx-plugins/codeblock-utils";

const contentDir = fileURLToPath(new URL("../content/", import.meta.url));
const componentsDir = path.join(contentDir, "docs/develop/(components)");

// Every .md and .mdx file under `dir`, as paths relative to `contentDir`.
async function pages(dir = contentDir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && /\.mdx?$/.test(entry.name))
    .map((entry) =>
      path.relative(contentDir, path.join(entry.parentPath, entry.name)),
    )
    .sort();
}

// The opening line of each fenced code block in `source`, with its line
// number and the meta string after the language.
function fences(source) {
  const found = [];
  let open = null;
  source.split("\n").forEach((line, index) => {
    const match = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (!match) return;
    const [, marker, info] = match;
    if (open) {
      if (marker[0] === open[0] && marker.length >= open.length && !info.trim())
        open = null;
      return;
    }
    open = marker;
    const [, meta = ""] = /^\S*\s*(.*)$/.exec(info.trim());
    found.push({ line: index + 1, meta });
  });
  return found;
}

// The attribute names in a fence's meta, in order, repeats included.
// fumadocs-core's parseCodeBlockAttributes keeps only the last value of a
// repeated name, so it can't show repeats; this uses the same pattern, and
// the test below checks it still finds the names that parser finds.
const attributeNames = (meta) =>
  [
    ...meta.matchAll(/(?<=^|\s)([a-zA-Z0-9_-]+)(?:=(?:"[^"]*"|'[^']*'|\d+))?/g),
  ].map(([, name]) => name);

const read = (page) => readFile(path.join(contentDir, page), "utf8");

// The title Fumadocs gives each fenced code block in `source`, in order.
const titles = (source) =>
  fences(source).map(
    ({ meta }) => parseCodeBlockAttributes(meta, ["title"]).attributes.title,
  );

test("no code fence under the docs content sets a meta attribute twice", async () => {
  const repeated = [];
  for (const page of await pages()) {
    for (const { line, meta } of fences(await read(page))) {
      const names = attributeNames(meta);
      assert.deepEqual(
        [...new Set(names)].sort(),
        Object.keys(parseCodeBlockAttributes(meta).attributes).sort(),
        `${page}:${line}: attribute names differ from Fumadocs' parser`,
      );
      if (new Set(names).size < names.length)
        repeated.push(`${page}:${line} ${meta}`);
    }
  }
  assert.deepEqual(repeated, []);
});

// The meta attributes fumadocs-core 16's rehypeCode reads by default; it
// drops the rest of the meta unread.
const fumadocsAttributes = ["title", "tab", "noCopy", "lineNumbers"];
// `copy` isn't read either, but the copy button is on by default, so many
// fences carry it harmlessly.
const allowedAttributes = [...fumadocsAttributes, "copy"];

test("no code fence under the docs content has meta that Fumadocs doesn't read", async () => {
  const unread = [];
  for (const page of await pages()) {
    for (const { line, meta } of fences(await read(page))) {
      // Code written on the fence's opening line, as in
      // ```tsx import { X } from "…";
      // lands here and is dropped from the rendered and copied snippet.
      const { rest } = parseCodeBlockAttributes(meta, allowedAttributes);
      if (rest.trim()) unread.push(`${page}:${line} ${rest.trim()}`);
    }
  }
  assert.deepEqual(unread, []);
});

// Fewer than this many Anatomy blocks means the scan missed the pages (39
// English develop pages have one today), not that they're all right.
const minAnatomyBlocks = 30;

test("each Malay develop page captions its Anatomy block 'Anatomi', where the English page has 'Anatomy'", async () => {
  const englishPages = (await pages(componentsDir)).filter(
    (page) => !page.endsWith(".ms.mdx"),
  );
  let anatomyBlocks = 0;
  const failures = [];
  for (const englishPage of englishPages) {
    const malayPage = englishPage.replace(/\.mdx$/, ".ms.mdx");
    const englishTitles = titles(await read(englishPage));
    const malayTitles = titles(await read(malayPage));
    // The Malay page translates the English one block for block, so its
    // Anatomy block is the one at the same position.
    englishTitles.forEach((title, i) => {
      if (title !== "Anatomy") return;
      anatomyBlocks++;
      if (malayTitles[i] !== "Anatomi")
        failures.push(`${malayPage} code block ${i + 1}: ${malayTitles[i]}`);
    });
  }
  assert.ok(
    anatomyBlocks >= minAnatomyBlocks,
    `found only ${anatomyBlocks} Anatomy blocks`,
  );
  assert.deepEqual(failures, []);
});

test("no Malay page titles a code block 'Anatomy'", async () => {
  const failures = [];
  for (const page of await pages()) {
    if (!page.endsWith(".ms.mdx")) continue;
    if (titles(await read(page)).includes("Anatomy")) failures.push(page);
  }
  assert.deepEqual(failures, []);
});
