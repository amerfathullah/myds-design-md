// Some of the docs' pages once imported names that don't exist (#360).
// Nothing rendered them, so the site still built, but the first Preview to
// use one would have broken it. So this type-checks the imports at the top of
// every page. The components' types come from the built
// @amerfathullah/myds-react.
import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import ts from "typescript";

import { contentDir, pages } from "./docs-pages.mjs";

const app = fileURLToPath(new URL("..", import.meta.url));

test("every name a docs page imports exists", () => {
  // Each page's imports, as a TypeScript file beside it
  const files = new Map(
    pages.flatMap(({ file, source }) => {
      const imports = source.match(/^import\s[^;]*?["'][^"']+["'];?$/gm);
      return imports
        ? [[path.join(contentDir, `${file}.tsx`), imports.join("\n")]]
        : [];
    }),
  );
  assert.ok(files.size >= 121, `found only ${files.size} pages with imports`);

  const { config } = ts.readConfigFile(`${app}tsconfig.json`, ts.sys.readFile);
  const options = {
    ...ts.parseJsonConfigFileContent(
      { ...config, include: [], files: [] },
      ts.sys,
      app,
    ).options,
    incremental: false,
    // The template pages name their previews' files with `.tsx`
    allowImportingTsExtensions: true,
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (name) => files.has(name) || fileExists(name);
  host.readFile = (name) => files.get(name) ?? readFile(name);
  host.getSourceFile = (name, target, ...rest) =>
    files.has(name)
      ? ts.createSourceFile(name, files.get(name), target)
      : getSourceFile(name, target, ...rest);

  const program = ts.createProgram([...files.keys()], options, host);
  const errors = [...files.keys()].flatMap((name) =>
    program
      .getSemanticDiagnostics(program.getSourceFile(name))
      .map(
        ({ messageText }) =>
          `${path.relative(contentDir, name).replace(/\.tsx$/, "")}: ${ts.flattenDiagnosticMessageText(messageText, " ")}`,
      ),
  );
  assert.deepEqual(errors, []);
});
