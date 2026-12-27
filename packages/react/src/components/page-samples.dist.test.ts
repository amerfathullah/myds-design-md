// The Footer pages' Code tabs import what they use (#461), and the file the
// SearchBar pages show for the "/" key compiles (#406). It type-checks each
// against the built package, so it needs `pnpm build` first.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

import { codeBlocks, sampleErrors } from "./docs-samples";

const root = resolve(__dirname, "../..");
const pagesDir = resolve(
  root,
  "../../apps/docs/content/docs/develop/(components)",
);
const read = (file: string) => readFileSync(resolve(pagesDir, file), "utf8");

const samples = [
  ...["footer.mdx", "footer.ms.mdx"].flatMap((file) =>
    [
      ...read(file).matchAll(/<Tab value="(?:Code|Kod)">([\s\S]*?)<\/Tab>/g),
    ].flatMap(([, tab], index) =>
      codeBlocks(tab!).map(({ code }) => ({
        where: `${file}, Code tab ${index + 1}`,
        code,
      })),
    ),
  ),
  ...["search-bar.mdx", "search-bar.ms.mdx"].flatMap((file) =>
    codeBlocks(read(file))
      .filter(({ info }) => info.includes('title="search-shortcut.tsx"'))
      .map(({ code }) => ({ where: `${file}, search-shortcut.tsx`, code })),
  ),
];

test("the samples are found: four on each Footer page, one on each SearchBar page", () => {
  expect(samples).toHaveLength(10);
});

const errors = sampleErrors(samples, root);

test.each(samples)("the sample in $where compiles", ({ where }) => {
  expect(errors.get(where)).toEqual([]);
});
