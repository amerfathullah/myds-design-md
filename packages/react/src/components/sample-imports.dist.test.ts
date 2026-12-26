// Every import of this package that a reader can copy from the docs pages
// (all of `apps/docs/content`, EN and MS), and from the Breadcrumb, Tabs and
// AnnounceBar stories' doc comments, names an entry the package exports and
// only names that entry exports, as TypeScript finds them in the built
// declarations (#278). The Breadcrumb develop pages' first Code tab imported
// the Breadcrumb parts from the Callout entry, and those two stories' Usage
// blocks imported `BreadcrumbEllipsis` and `AnnounceBarProps`, which no entry
// exports. The pages' previews and the stories import from elsewhere, so
// nothing else failed. Other stories' doc comments are left out: several
// default-import a component, which no entry exports. It reads the samples
// statically, as `toast.dist.test.ts` does, and needs `pnpm build` first.
/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";

import { codeBlocks, commentText } from "./docs-samples";

const root = resolve(__dirname, "../..");
const repo = resolve(root, "../..");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  name: string;
  exports: Record<string, unknown>;
};
const contentDir = resolve(repo, "apps/docs/content");
const storiesDir = resolve(repo, "apps/storybook/stories");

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

// The story files whose doc comments are checked
const checkedStories = [
  "announce-bar.stories.tsx",
  "breadcrumb.stories.tsx",
  "tabs.stories.tsx",
];

// Every fenced code block in any doc comment of those story files. Most sit
// in the JSDoc on `meta`, which Storybook shows as the story's docs page.
function storySamples(): Sample[] {
  return checkedStories.flatMap((name) => {
    const file = resolve(storiesDir, name);
    const text = read(file);
    return [...text.matchAll(/\/\*\*[\s\S]*?\*\//g)].flatMap((comment) => {
      // The file's line the comment starts on, less one
      const before = text.slice(0, comment.index).split("\n").length - 1;
      return codeBlocks(commentText(comment[0])).map((block) => ({
        where: `${label(file)}:${before + block.line}`,
        code: block.code,
      }));
    });
  });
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

describe.each([
  // Fewer imports than this means the scan missed the samples (there are
  // about 480 on the pages and one in each story's Usage block today), not
  // that they're all right.
  { from: "docs pages", samples: pageSamples, atLeast: 400 },
  { from: "stories' doc comments", samples: storySamples, atLeast: 3 },
])("imports of the package in the $from", ({ samples, atLeast }) => {
  const imports = packageImports(samples());

  test("are found", () => {
    expect(imports.length).toBeGreaterThanOrEqual(atLeast);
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
