// The SearchBar pages' controlled example is written five times: once as the
// component its Preview renders, and in two Code tabs on each of the English
// and Malay pages. Its Code tabs once closed the results on a click that the
// Preview handled (#407), so this holds every Code tab to the Preview's code,
// and the Hint example's too. The Malay tabs may name the input in Malay.
//
// The examples once said "Press / to search" and didn't handle the key
// (#406). SearchBarInput's `shortcut` does now, and a file lets the person turn
// it off. That file is written four times: the one the docs site runs, the one
// Storybook runs, and the one each page shows.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const repo = new URL("../../../", import.meta.url);
const readFile = (file) => fs.readFileSync(new URL(file, repo), "utf8");
const read = (file) =>
  readFile(`apps/docs/content/docs/develop/(components)/${file}`);

// The code of each example from its first state to its end, without the lines
// that make the Preview a component, or indentation
const examples = (source) =>
  [
    ...source.matchAll(
      /const (?:inputRef|shortcut) = [\s\S]*?<\/SearchShortcutCheckbox>\n\s*<\/div>/g,
    ),
  ].map(([code]) =>
    code
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && line !== "return (")
      .join("\n"),
  );

const client = read("search-bar.client.tsx");
const previews = examples(client);

test("the Previews have one controlled example and one with a hint", () => {
  assert.equal(previews.length, 2);
  assert.ok(previews[0].includes("<SearchBarResults open={open}>"));
  assert.ok(!previews[1].includes("<SearchBarResults"));
});

// A Preview's code as a page's Code tab shows it: with the page's words, and
// without what lets several bars share the page
const shown = (code, lang, name) => {
  // The Hint example's ref is only for what's on screen
  if (!code.includes("inputRef.current"))
    code = code.replace(/^(const inputRef = .*|ref=\{inputRef\})\n/gm, "");
  const [, words] = new RegExp(`${lang}: \\{([^}]*)\\}`).exec(client);
  return code
    .replace(/^const onScreen = .*\n/m, "")
    .replace("useSearchShortcut(onScreen)", "useSearchShortcut()")
    .replace(/\{words\.(\w+)\}/g, (_, key) => {
      const [, text] = new RegExp(`${key}: "([^"]*)"`).exec(words);
      return text;
    })
    .replace('aria-label="Search by name"', `aria-label="${name}"`);
};

for (const [file, lang, name] of [
  ["search-bar.mdx", "eng", "Search by name"],
  ["search-bar.ms.mdx", "bm", "Cari nama"],
]) {
  const page = read(file);

  test(`${file}'s Code tabs show the Previews' code`, () => {
    const [controlled, hint] = previews.map((code) => shown(code, lang, name));
    assert.deepEqual(examples(page), [controlled, hint, controlled]);
  });

  test(`${file} shows a key in a hint only where the shortcut is set up`, () => {
    const hints = page.match(/<SearchBarHint[\s>](?:(?!<\/)[\s\S])*<Pill/g);
    const set = page.match(/^\s*const shortcut = useSearchShortcut\(/gm);
    assert.equal(hints?.length, 3);
    assert.equal(set?.length, 3);
    assert.equal(page.match(/^\s*shortcut=\{shortcut\}$/gm)?.length, 3);
  });

  test(`${file} shows the file that turns the key off`, () => {
    const [, code] = /title="search-shortcut\.tsx"\n([\s\S]*?)```/.exec(page);
    assert.equal(code, readFile("apps/docs/components/search-shortcut.tsx"));
  });

  test(`${file}'s SearchBarHint props name SearchBarHint`, () => {
    assert.match(page, /^### SearchBarHint\n\n`SearchBarHint` /m);
  });
}

test("Storybook runs the same file", () => {
  assert.equal(
    readFile("apps/storybook/stories/components/search-shortcut.tsx"),
    readFile("apps/docs/components/search-shortcut.tsx"),
  );
});
