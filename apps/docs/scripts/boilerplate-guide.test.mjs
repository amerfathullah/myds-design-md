// The Next.js guide offers the boilerplate before the steps to set MYDS up by
// hand (#641). So this holds the command it gives, in each language, and the
// one in each README, to the boilerplate's folder in this repository.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import { contentDir } from "./docs-pages.mjs";

const root = new URL("../../../", import.meta.url);
const folder = "boilerplate/nextjs";
const boilerplateUrl = `https://github.com/amerfathullah/myds-design-md/tree/main/${folder}`;

// Each command in `source` that creates a project from an example: where it is,
// and the example's address
const createCommands = (source) =>
  [
    ...source.matchAll(
      /^[ \t]*npx create-next-app@latest \S+ --example (\S+)$/gm,
    ),
  ].map(({ index, 1: example }) => ({ index, example }));

test("the boilerplate's folder holds a project", () => {
  assert.ok(fs.existsSync(new URL(`${folder}/package.json`, root)));
});

for (const file of ["README.md", `${folder}/README.md`])
  test(`${file} gives the command that creates a project from the boilerplate`, () => {
    const commands = createCommands(
      fs.readFileSync(new URL(file, root), "utf8"),
    );
    assert.deepEqual(
      commands.map(({ example }) => example),
      [boilerplateUrl],
    );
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
      [boilerplateUrl],
    );
    assert.ok(commands[0].index < source.indexOf("<Steps>"));
  });
