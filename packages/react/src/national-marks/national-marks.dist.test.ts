// The built package, loaded by Node through the `import` and the `require`
// condition, and resolved by TypeScript as a consumer of each condition
// resolves it. No entry exports a national mark, and the build holds no Jata
// Negara (ADR-0007). The Masthead shows the flag. It needs `pnpm build` first,
// and fails, rather than skips, without it.
/// <reference types="node" />
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, test } from "vitest";

import { MalaysiaFlag } from "./malaysia-flag";
import {
  jataNegaraPattern,
  markNames,
  mastheadFlagProps,
} from "./national-marks-test-cases";

const root = resolve(__dirname, "../..");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  name: string;
  exports: Record<string, unknown>;
};
const iconEntry = `${pkg.name}/icon`;
const entries = Object.keys(pkg.exports).map((key) =>
  key.replace(/^\./, pkg.name),
);

// A Node program that loads every entry through the `import` or `require`
// condition. It prints the file `/icon` resolved to, each entry's export
// names, and the markup of the Masthead's header.
const program = (load: string, resolveEntry: string) => `
  ${load}
  const { MastheadHeader } = modules[${JSON.stringify(`${pkg.name}/masthead`)}];
  console.log(JSON.stringify({
    file: ${resolveEntry}(${JSON.stringify(iconEntry)}),
    names: Object.fromEntries(
      Object.entries(modules).map(([entry, module]) => [entry, Object.keys(module)]),
    ),
    masthead: renderToStaticMarkup(
      createElement(MastheadHeader, null, "An official website"),
    ),
  }));`;
const programs = {
  import: program(
    `import { createElement } from "react";
     import { renderToStaticMarkup } from "react-dom/server";
     const entries = ${JSON.stringify(entries)};
     const modules = Object.fromEntries(await Promise.all(
       entries.map(async (entry) => [entry, await import(entry)]),
     ));`,
    "import.meta.resolve",
  ),
  require: program(
    `const { createElement } = require("react");
     const { renderToStaticMarkup } = require("react-dom/server");
     const entries = ${JSON.stringify(entries)};
     const modules = Object.fromEntries(
       entries.map((entry) => [entry, require(entry)]),
     );`,
    "require.resolve",
  ),
};

function load(condition: keyof typeof programs) {
  const output = execFileSync(
    process.execPath,
    [
      `--input-type=${condition === "import" ? "module" : "commonjs"}`,
      "--eval",
      programs[condition],
    ],
    { cwd: root, encoding: "utf8" },
  );
  return JSON.parse(output) as {
    file: string;
    names: Record<string, string[]>;
    masthead: string;
  };
}

// Every entry's declarations, as a consumer whose file is an ES module
// (`import`) or CommonJS (`require`) resolves them under `NodeNext`
function declarations(condition: "import" | "require") {
  const options: ts.CompilerOptions = {
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    noEmit: true,
    types: [],
  };
  const consumer = resolve(
    root,
    condition === "import" ? "consumer.mts" : "consumer.cts",
  );
  const mode =
    condition === "import" ? ts.ModuleKind.ESNext : ts.ModuleKind.CommonJS;
  const files = Object.fromEntries(
    entries.map((entry) => {
      const { resolvedModule } = ts.resolveModuleName(
        entry,
        consumer,
        options,
        ts.sys,
        undefined,
        undefined,
        mode,
      );
      if (!resolvedModule) throw new Error(`${entry} has no declarations`);
      return [entry, resolvedModule.resolvedFileName];
    }),
  );
  const program = ts.createProgram(Object.values(files), options);
  const checker = program.getTypeChecker();
  const exportsOf = (entry: string) => {
    const source = program.getSourceFile(files[entry] as string);
    const module = source && checker.getSymbolAtLocation(source);
    if (!module) throw new Error(`${entry} declares no module`);
    return checker.getExportsOfModule(module).map(({ name }) => name);
  };
  return { files, exportsOf };
}

describe.each([
  ["import", /\/dist\/icons\/index\.mjs$/, /\/dist\/icons\/index\.d\.mts$/],
  ["require", /\/dist\/icons\/index\.js$/, /\/dist\/icons\/index\.d\.ts$/],
] as const)("the built package, through `%s`", (condition, file, typesFile) => {
  const built = load(condition);
  const types = declarations(condition);

  test("resolves `/icon` to the built entry for that condition", () => {
    expect(built.file).toMatch(file);
    expect(types.files[iconEntry]).toMatch(typesFile);
  });

  test("`/icon` exports 218 names", () => {
    const names = built.names[iconEntry] ?? [];
    expect(names).toHaveLength(218);
    expect(types.exportsOf(iconEntry).sort()).toEqual([...names].sort());
  });

  test.each(entries)("%s exports no national mark", (entry) => {
    const names = [...(built.names[entry] ?? []), ...types.exportsOf(entry)];
    expect(names).not.toEqual([]);
    expect(names.filter((name) => markNames.includes(name))).toEqual([]);
  });

  test("the Masthead's header shows the flag", () => {
    expect(built.masthead).toContain(
      renderToStaticMarkup(createElement(MalaysiaFlag, mastheadFlagProps)),
    );
  });
});

// The source maps too, as they carry the source they map
test("no built file holds the Jata Negara", () => {
  const dist = resolve(root, "dist");
  const files = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => resolve(entry.parentPath, entry.name));
  expect(files).not.toEqual([]);
  expect(
    files.filter(
      (file) =>
        jataNegaraPattern.test(file) ||
        jataNegaraPattern.test(readFileSync(file, "utf8")),
    ),
  ).toEqual([]);
});
