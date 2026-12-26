// Every code sample in a story file's doc comments, which Storybook shows on
// the component's Docs page, compiles when copied into a file of its own.
// 28 of the 40 didn't (#344): ten default-imported a component, which no
// entry does, and the others used parts they never imported, variables they
// never set, or several elements with no parent. It type-checks them against
// the built package, so it needs `pnpm build` first.
/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { expect, test } from "vitest";

import { codeBlocks, commentText, sampleErrors } from "./docs-samples";

const root = resolve(__dirname, "../..");
const storiesDir = resolve(root, "../../apps/storybook/stories");

const stories = readdirSync(storiesDir)
  .filter((name) => name.endsWith(".stories.tsx"))
  .map((name) => ({
    name,
    text: readFileSync(resolve(storiesDir, name), "utf8"),
  }));

const samples = stories.flatMap(({ name, text }) =>
  [...text.matchAll(/\/\*\*[\s\S]*?\*\//g)].flatMap((comment) => {
    // The file's line the comment starts on, less one
    const before = text.slice(0, comment.index).split("\n").length - 1;
    return codeBlocks(commentText(comment[0])).map(({ info, code, line }) => ({
      where: `${name}:${before + line}`,
      info,
      code,
    }));
  }),
);

test("the samples are found", () => {
  expect(samples.length).toBeGreaterThanOrEqual(40);
});

const errors = sampleErrors(samples, root);

test.each(samples)("the sample at $where compiles", ({ where }) => {
  expect(errors.get(where)).toEqual([]);
});

// Storybook shows a doc comment only from right above `meta` or a story, and
// a `description.component` in the story's parameters replaces `meta`'s
test("Storybook shows each comment that holds a sample", () => {
  const hidden = stories.filter(({ text }) => {
    const comments = [
      ...text.matchAll(/\/\*\*(?:(?!\*\/)[\s\S])*```[\s\S]*?\*\//g),
    ];
    return (
      comments.some(
        ({ 0: comment, index }) =>
          !/^\s*(?:\/\/.*\s*)*(?:const meta|export const)\b/.test(
            text.slice(index + comment.length),
          ),
      ) ||
      (comments.length > 0 && /description:\s*\{\s*component:/.test(text))
    );
  });
  expect(hidden.map(({ name }) => name)).toEqual([]);
});

test("no sample shows a comment as text, and each is highlighted as TSX", () => {
  const wrong = samples.flatMap(({ where, info, code }) => {
    const texts: string[] = [];
    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node)) texts.push(node.text);
      ts.forEachChild(node, visit);
    };
    visit(
      ts.createSourceFile(
        "sample.tsx",
        code,
        ts.ScriptTarget.Latest,
        false,
        ts.ScriptKind.TSX,
      ),
    );
    return texts.some((text) => /^[ \t]*\/\//m.test(text)) || info !== "tsx"
      ? [where]
      : [];
  });
  expect(wrong).toEqual([]);
});

test("no story file has a placeholder or the template's comment", () => {
  const placeholder =
    /insert-description-here|\bInsert a\b|Storybook stories for different variants of a component/;
  expect(
    stories
      .filter(({ text }) => placeholder.test(text))
      .map(({ name }) => name),
  ).toEqual([]);
});
