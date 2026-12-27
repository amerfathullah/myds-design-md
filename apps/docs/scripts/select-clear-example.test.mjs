// The Select guideline shows a search field and a Clear button inside the
// list, where the keyboard can't reach them (#547). So this holds the note after
// each of its lists of menu types to a link to the develop page's Clear button
// example, and that example's Code tab to the code its Preview runs.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const read = (file) =>
  fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const page = (section, file) =>
  read(`content/docs/${section}/(components)/${file}`);

// The example's code from its ref to its end, without the lines that make the
// Preview a component, or indentation
const example = (source) =>
  /const triggerRef = [\s\S]*?<\/Button>\n\s*\)\}\n\s*<\/div>/
    .exec(source)?.[0]
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && line !== "return (")
    .join("\n");

const component = read("components/select-clear.tsx");

// The Preview's code with the page's words
const shown = (lang) => {
  const [, words] = new RegExp(`${lang}: \\{([^}]*)\\}`).exec(component);
  const word = (key) => new RegExp(`\\b${key}: "([^"]*)"`).exec(words)[1];
  return example(component)
    .replace(/=\{words\.(\w+)\}/g, (_, key) => `="${word(key)}"`)
    .replace(/\{words\.(\w+)\}/g, (_, key) => word(key));
};

for (const [file, lang, section] of [
  ["select.mdx", "eng", "clear-button"],
  ["select.ms.mdx", "bm", "butang-kosongkan"],
]) {
  test(`develop/${file}: the Clear example's Code tab shows its Preview's code`, () => {
    const source = page("develop", file);
    assert.match(source, new RegExp(`<SelectClearExample lang="${lang}" />`));
    assert.equal(example(source), shown(lang));
  });

  test(`design/${file}: a note on each kind of menu links to the Clear example`, () => {
    const parts = page("design", file).split(/^### /m);
    for (const image of ["select-menu-list-type", "context-menu-type"]) {
      const part = parts.find((text) => text.includes(`/design/${image}.png`));
      const [, note] = /<Callout\b([\s\S]*?)<\/Callout>/.exec(part) ?? [];
      assert.ok(note, `no note beside ${image}.png`);
      assert.ok(note.includes(`(/docs/develop/select#${section})`));
    }
  });
}
