// The develop pages' Controlled samples pass the state and a handler of the
// type the component takes. They once passed no handler, and the date pickers'
// passed a string, or a range to the wrong picker (#347). It type-checks each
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

const examples = (
  [
    ["input", "onChange"],
    ["date-field", "onChange"],
    ["checkbox", "onCheckedChange"],
    ["date-picker", "onValueChange"],
    ["daterange-picker", "onValueChange"],
    ["alert-dialog", "onOpenChange"],
    ["dialog", "onOpenChange"],
    ["dropdown", "onOpenChange"],
    ["tooltip", "onOpenChange"],
  ] as const
).flatMap(([page, handler]) =>
  [`${page}.mdx`, `${page}.ms.mdx`].map((where) => {
    const text = readFileSync(resolve(pagesDir, where), "utf8");
    const [, section] =
      /^### (?:.*Controlled .*|Keadaan Tidak Terkawal vs Terkawal)\n([\s\S]*?)(?=^##)/m.exec(
        text,
      ) ?? [];
    const blocks = codeBlocks(section ?? "");
    return { where, handler, blocks, code: blocks[0]?.code ?? "" };
  }),
);

const errors = sampleErrors(examples, root);

test.each(examples)(
  "the Controlled sample in $where holds its state and compiles",
  ({ where, handler, blocks, code }) => {
    expect(blocks).toHaveLength(1);
    expect(code).toContain("useState");
    expect(code).toContain(`${handler}={`);
    expect(errors.get(where)).toEqual([]);
  },
);
