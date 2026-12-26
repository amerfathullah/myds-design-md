// The SearchBar pages' controlled example is written five times: once as the
// component its Preview renders, and in two Code tabs on each of the English
// and Malay pages. Its Code tabs once closed the results on a click that the
// Preview handled (#407), so this holds every Code tab to the Preview's code.
// The Malay tabs may name the input in Malay.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const read = (file) =>
  fs.readFileSync(
    new URL(`../content/docs/develop/(components)/${file}`, import.meta.url),
    "utf8",
  );

// The example's code from its first state to its end, without the lines that
// make the Preview a component, or indentation
const examples = (source) =>
  [...source.matchAll(/const inputRef = [\s\S]*?\n\s*<\/SearchBar>/g)].map(
    ([code]) =>
      code
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && line !== "return (")
        .join("\n"),
  );

const [preview, ...others] = examples(read("search-bar.client.tsx"));

test("the Preview has one controlled example", () => {
  assert.ok(preview?.includes("<SearchBarResults open={open}>"));
  assert.deepEqual(others, []);
});

for (const [file, name] of [
  ["search-bar.mdx", "Search by name"],
  ["search-bar.ms.mdx", "Cari nama"],
])
  test(`${file}'s two Code tabs show the Preview's controlled example`, () => {
    const code = preview.replace(
      'aria-label="Search by name"',
      `aria-label="${name}"`,
    );
    assert.deepEqual(examples(read(file)), [code, code]);
  });
