// 150 of the pages' code samples showed several elements with no parent, so
// they didn't compile when copied whole, and a few had other slips, such as a
// tag that isn't closed (#342). So this parses each one as a reader's file.
// It doesn't check types or imports: some samples show only a part, whose
// imports are elsewhere on the page.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import ts from "typescript";

import { contentDir, pages, samples } from "./docs-pages.mjs";

const parse = (code) =>
  ts.createSourceFile(
    "sample.tsx",
    code,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.TSX,
  );

const syntaxErrors = (code) =>
  // `transpileModule` reports the syntax errors, and only those
  ts
    .transpileModule(code, {
      fileName: "sample.tsx",
      reportDiagnostics: true,
      compilerOptions: { jsx: ts.JsxEmit.Preserve },
    })
    .diagnostics.map(({ messageText }) =>
      ts.flattenDiagnosticMessageText(messageText, " "),
    );

// The accessibility guide's do/don't comparisons are there to read, not copy
const copied = samples.filter(
  ({ code }) => !(code.includes("// ✅") && code.includes("// ❌")),
);

test("each code sample is one that compiles, but for its types", () => {
  assert.ok(samples.length >= 600, `found only ${samples.length} samples`);
  assert.equal(samples.length - copied.length, 4);
  const broken = copied.flatMap(({ file, line, code }) => {
    // `...` on its own, or alone in braces, stands for code left out
    const whole = code
      .replace(/\{\s*\.\.\.\s*\}/g, "{undefined}")
      .replace(/^\s*\.\.\.\s*$/gm, "");
    const [error] = syntaxErrors(whole);
    // A sample can be one object, such as a column of a table
    return error && syntaxErrors(`(${whole})`).length
      ? [`${file}:${line}: ${error}`]
      : [];
  });
  assert.deepEqual(broken, []);
});

test("no code sample shows a comment as text", () => {
  const shown = copied.flatMap(({ file, line, code }) => {
    const texts = [];
    const visit = (node) => {
      if (ts.isJsxText(node)) texts.push(node.text);
      ts.forEachChild(node, visit);
    };
    visit(parse(code));
    return texts
      .flatMap((text) => text.match(/^[ \t]*(\/\/|\/\*).*$/gm) ?? [])
      .map((comment) => `${file}:${line}: ${comment.trim()}`);
  });
  assert.deepEqual(shown, []);
});

// With no language, a sample shows in one colour (#461). The template pages
// also show trees of parts, which have none.
test("each code block on a component's page names its language", () => {
  const plain = pages.flatMap(({ file }) => {
    if (!file.startsWith("develop/(components)/")) return [];
    let fence = "";
    return fs
      .readFileSync(`${contentDir}${file}`, "utf8")
      .split("\n")
      .flatMap((line, index) => {
        const [, ticks, info] = /^[ \t]*(`{3,})[ \t]*(.*)$/.exec(line) ?? [];
        if (!ticks) return [];
        if (fence) {
          if (ticks.length >= fence.length && !info) fence = "";
          return [];
        }
        fence = ticks;
        return info ? [] : [`${file}:${index + 1}`];
      });
  });
  assert.deepEqual(plain, []);
});
