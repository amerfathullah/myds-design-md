// Reads the code samples the docs pages and the stories' doc comments show,
// for the tests that check them (`toast.dist.test.ts`, `radio-docs.test.ts`,
// `sample-imports.dist.test.ts`, `story-samples.dist.test.ts`,
// `tabs-samples.dist.test.ts`, `controlled-samples.dist.test.ts`,
// `field-stories.test.ts`).
// It's a `.ts` file, so the build, which takes `src/components/**/*.tsx` as
// entries, leaves it out.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInThisContext } from "node:vm";
import ts from "typescript";

export type Block = { info: string; code: string; line: number };

// The fenced code blocks in `text`: each one's info string, its code as a
// reader copies it, with the fence's indent removed from each line as
// Markdown removes it, and the line its opening fence is on. A fence is
// three or more backticks or tildes, and only a run of the same character,
// at least as long and with nothing after it, closes it, so a ```` fence can
// hold ``` lines.
export function codeBlocks(text: string): Block[] {
  const lines = text.split("\n");
  const blocks: Block[] = [];
  for (let start = 0; start < lines.length; start++) {
    const open = /^( *)(`{3,}|~{3,})(.*)$/.exec(lines[start]!);
    if (!open) continue;
    const spaces = open[1]!;
    const marker = open[2]!;
    const indent = new RegExp(`^ {0,${spaces.length}}`);
    const close = new RegExp(`^ *\\${marker[0]}{${marker.length},}\\s*$`);
    let end = start + 1;
    while (end < lines.length && !close.test(lines[end]!)) end++;
    if (end === lines.length)
      throw new Error(`The fence on line ${start + 1} isn't closed`);
    blocks.push({
      info: open[3]!.trim(),
      code: lines
        .slice(start + 1, end)
        .map((line) => line.replace(indent, ""))
        .join("\n"),
      line: start + 1,
    });
    start = end;
  }
  return blocks;
}

// A story file's doc comment, the JSDoc on `meta`, as written in the file
export function metaComment(storyText: string): string {
  const end = storyText.indexOf("\nconst meta = ");
  const start = end === -1 ? -1 : storyText.lastIndexOf("/**", end);
  if (start === -1) throw new Error("The story has no doc comment on `meta`");
  return storyText.slice(start, end).trim();
}

// What a doc comment says: its text without the `/**` and `*/` around it, and
// with each line's leading ` * ` stripped
export const commentText = (comment: string) =>
  comment
    .replace(/^\/\*\*/, "")
    .replace(/\*\/$/, "")
    .split("\n")
    .map((line) => line.replace(/^\s*\* ?/, ""))
    .join("\n");

// The errors TypeScript finds in each of `samples`, by where it is. Each is
// type-checked as a file of its own in `folder`, which resolves its imports.
export function sampleErrors(
  samples: { where: string; code: string }[],
  folder: string,
  options: ts.CompilerOptions = {},
): Map<string, string[]> {
  const all: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    types: [],
    ...options,
  };
  const files = new Map(
    samples.map(({ where, code }, index) => [
      resolve(folder, `sample-${index}.tsx`),
      // An `export` makes a sample with no import a module too
      { where, text: `${code}\nexport {};` },
    ]),
  );
  const host = ts.createCompilerHost(all);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (file) => files.has(file) || fileExists(file);
  host.readFile = (file) => files.get(file)?.text ?? readFile(file);
  host.getSourceFile = (file, language, ...rest) =>
    files.has(file)
      ? ts.createSourceFile(file, files.get(file)!.text, language, true)
      : getSourceFile(file, language, ...rest);
  const program = ts.createProgram([...files.keys()], all, host);
  return new Map(
    [...files].map(([file, { where }]) => [
      where,
      ts
        .getPreEmitDiagnostics(program, program.getSourceFile(file))
        .map(({ messageText }) =>
          ts.flattenDiagnosticMessageText(messageText, "\n"),
        ),
    ]),
  );
}

// Compiles `file`, a TSX module, and runs it as CommonJS, with each module it
// imports taken from `modules`. The docs app and Storybook resolve their
// imports with aliases this package's tests don't have, so they're given the
// library's source here instead.
export function load(
  file: string,
  modules: Record<string, unknown>,
): Record<string, unknown> {
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const module = { exports: {} as Record<string, unknown> };
  const require = (specifier: string) => {
    if (!(specifier in modules))
      throw new Error(`${file} imports ${specifier}, not given here`);
    return modules[specifier];
  };
  const run = runInThisContext(
    `(function (require, module, exports) {${outputText}\n})`,
    { filename: file },
  ) as (...args: unknown[]) => void;
  run(require, module, module.exports);
  return module.exports;
}
