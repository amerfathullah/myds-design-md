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

// The attribute names in a fence's meta, in order, as Fumadocs reads them
// (the same pattern as fumadocs-core's parseCodeBlockAttributes).
const attributeNames = (meta) =>
  [
    ...meta.matchAll(/(?<=^|\s)([a-zA-Z0-9_-]+)(?:=(?:"[^"]*"|'[^']*'|\d+))?/g),
  ].map(([, name]) => name);

const titles = (source) =>
  fences(source).map(
    ({ meta }) => parseCodeBlockAttributes(meta, ["title"]).attributes.title,
  );

test("no code fence under the docs content sets a meta attribute twice", async () => {
  const repeated = [];
  for (const page of await pages()) {
    const source = await readFile(path.join(contentDir, page), "utf8");
    for (const { line, meta } of fences(source)) {
      const names = attributeNames(meta);
      const twice = names.filter((name, i) => names.indexOf(name) !== i);
      if (twice.length) repeated.push(`${page}:${line} ${meta}`);
    }
  }
  assert.deepEqual(repeated, []);
});

test("each Malay develop page captions its Anatomy block 'Anatomi', where the English page has 'Anatomy'", async () => {
  const pairs = (await pages(componentsDir)).filter(
    (page) => !page.endsWith(".ms.mdx"),
  );
  let anatomyPages = 0;
  const wrong = [];
  for (const page of pairs) {
    const english = titles(await readFile(path.join(contentDir, page), "utf8"));
    const malayPage = page.replace(/\.mdx$/, ".ms.mdx");
    const malay = titles(
      await readFile(path.join(contentDir, malayPage), "utf8"),
    );
    english.forEach((title, i) => {
      if (title !== "Anatomy") return;
      anatomyPages++;
      if (malay[i] !== "Anatomi")
        wrong.push(`${malayPage} block ${i + 1}: ${malay[i]}`);
    });
  }
  assert.ok(anatomyPages > 30, `found only ${anatomyPages} Anatomy blocks`);
  assert.deepEqual(wrong, []);
});

test("no code block is titled 'Pelaksanaan', and no Malay page titles one 'Anatomy'", async () => {
  const wrong = [];
  for (const page of await pages()) {
    const source = await readFile(path.join(contentDir, page), "utf8");
    for (const title of titles(source)) {
      if (
        title === "Pelaksanaan" ||
        (page.endsWith(".ms.mdx") && title === "Anatomy")
      )
        wrong.push(`${page}: ${title}`);
    }
  }
  assert.deepEqual(wrong, []);
});
