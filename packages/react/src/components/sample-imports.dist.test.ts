// Every import of this package that a reader can copy from the docs pages
// (all of `apps/docs/content`, EN and MS) names an entry the package exports
// and only names that entry exports, as TypeScript finds them in the built
// declarations (#278). The Breadcrumb develop pages' first Code tab imported
// the Breadcrumb parts from the Callout entry. The pages' previews import from
// elsewhere, so nothing else failed. `story-samples.dist.test.ts` checks the
// samples in the stories. It reads the samples statically, as
// `toast.dist.test.ts` does, and needs `pnpm build` first.
/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";

import { codeBlocks } from "./docs-samples";

const root = resolve(__dirname, "../..");
const repo = resolve(root, "../..");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  name: string;
  exports: Record<string, unknown>;
};
const contentDir = resolve(repo, "apps/docs/content");

const read = (file: string) => readFileSync(file, "utf8");
const label = (file: string) => relative(repo, file);

/*========================================================================================================================*/
// The samples

type Sample = { where: string; code: string };

// Every fenced code block on every docs page
function pageSamples(): Sample[] {
  return readdirSync(contentDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.mdx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort()
    .flatMap((file) =>
      codeBlocks(read(file)).map((block) => ({
        where: `${label(file)}:${block.line}`,
        code: block.code,
      })),
    );
}

type Import = { where: string; specifier: string; names: string[] };

// Each import declaration of this package in `samples`: the module it names
// and the names it imports from it. A default import is the name `default`;
// a namespace or side-effect import names none.
function packageImports(samples: Sample[]): Import[] {
  return samples.flatMap(({ where, code }) => {
    const source = ts.createSourceFile(
      "sample.tsx",
      code,
      ts.ScriptTarget.Latest,
      false,
      ts.ScriptKind.TSX,
    );
    return source.statements.flatMap((statement) => {
      if (
        !ts.isImportDeclaration(statement) ||
        !ts.isStringLiteral(statement.moduleSpecifier)
      )
        return [];
      const specifier = statement.moduleSpecifier.text;
      if (specifier !== pkg.name && !specifier.startsWith(`${pkg.name}/`))
        return [];
      const clause = statement.importClause;
      const bindings = clause?.namedBindings;
      const names = [
        ...(clause?.name ? ["default"] : []),
        ...(bindings && ts.isNamedImports(bindings)
          ? bindings.elements.map(
              (element) => (element.propertyName ?? element.name).text,
            )
          : []),
      ];
      return [{ where, specifier, names }];
    });
  });
}

/*========================================================================================================================*/
// The built entries

// The module names a consumer can import: the package's name followed by
// each `exports` key
const entries = Object.keys(pkg.exports).map((key) =>
  key === "." ? pkg.name : `${pkg.name}/${key.replace(/^\.\//, "")}`,
);

// The names each entry exports, values and types alike, as TypeScript
// resolves the entry's declarations for a bundler
function exportedNames(): Map<string, Set<string>> {
  const options: ts.CompilerOptions = {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    noEmit: true,
    types: [],
  };
  const consumer = resolve(root, "consumer.ts");
  const files = new Map(
    entries.map((entry) => {
      const { resolvedModule } = ts.resolveModuleName(
        entry,
        consumer,
        options,
        ts.sys,
      );
      if (!resolvedModule) throw new Error(`${entry} has no declarations`);
      return [entry, resolvedModule.resolvedFileName];
    }),
  );
  const program = ts.createProgram([...files.values()], options);
  const checker = program.getTypeChecker();
  return new Map(
    [...files].map(([entry, file]) => {
      const source = program.getSourceFile(file);
      const module = source && checker.getSymbolAtLocation(source);
      if (!module) throw new Error(`${entry} declares no module`);
      const names = checker
        .getExportsOfModule(module)
        .map((symbol) => symbol.name);
      return [entry, new Set(names)];
    }),
  );
}

/*========================================================================================================================*/
// The tests

// Built once: it doesn't depend on the samples
const exported = exportedNames();

describe("imports of the package in the docs pages", () => {
  const imports = packageImports(pageSamples());

  test("are found", () => {
    // Fewer imports than this means the scan missed the samples (there are
    // about 480 today), not that they're all right.
    expect(imports.length).toBeGreaterThanOrEqual(400);
  });

  test("each name an entry the package exports", () => {
    const missing = imports
      .filter(({ specifier }) => !entries.includes(specifier))
      .map(({ where, specifier }) => `${where}: ${specifier}`);
    expect(missing).toEqual([]);
  });

  test("each import only names its entry exports", () => {
    const unexported = imports.flatMap(({ where, specifier, names }) =>
      names
        .filter((name) => !exported.get(specifier)?.has(name))
        .map((name) => `${where}: ${name} from ${specifier}`),
    );
    expect(unexported).toEqual([]);
  });
});
