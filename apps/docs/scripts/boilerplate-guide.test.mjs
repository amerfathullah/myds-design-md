// The Next.js guide offers the boilerplate before the steps to set MYDS up by
// hand (#641). So this holds the command it gives, in each language, to the one
// in the boilerplate's own README, and to a folder that this repository holds.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import { contentDir } from "./docs-pages.mjs";

const root = new URL("../../../", import.meta.url);
const folders = "https://github.com/amerfathullah/myds-design-md/tree/main/";

// Where each command that creates a project from an example is in `source`, and
// the address of its example
const createCommands = (source) =>
  [
    ...source.matchAll(
      /^[ \t]*npx create-next-app@latest \S+ --example (\S+)$/gm,
    ),
  ].map(({ index, 1: example }) => ({ index, example }));

const [{ example }] = createCommands(
  fs.readFileSync(new URL("boilerplate/nextjs/README.md", root), "utf8"),
);

test("the boilerplate's command points to a project in this repository", () => {
  assert.ok(example.startsWith(folders), example);
  const folder = example.slice(folders.length);
  assert.ok(fs.existsSync(new URL(`${folder}/package.json`, root)), folder);
});

for (const file of ["nextjs.mdx", "nextjs.ms.mdx"])
  test(`${file} gives the boilerplate's command before the manual steps`, () => {
    const source = fs.readFileSync(
      `${contentDir}develop/(installation)/${file}`,
      "utf8",
    );
    const commands = createCommands(source);
    assert.deepEqual(
      commands.map(({ example }) => example),
      [example],
    );
    assert.ok(commands[0].index < source.indexOf("<Steps>"));
  });
