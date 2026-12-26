// The Tabs examples on the develop pages (EN/MS) and in the Tabs stories work
// for the reader who copies them or lands on them. The pages' Preview/Code
// boxes opened empty and no Code tab compiled (#339), no list had a name
// (#332), and the stories' Usage sample didn't compile and had a panel with
// no tab (#340). It reads the files statically, as `toast.dist.test.ts` does,
// and type-checks the samples against the built package, so it needs
// `pnpm build` first.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";

import { codeBlocks, commentText, metaComment } from "./docs-samples";

const root = resolve(__dirname, "../..");
const repo = resolve(root, "../..");
const read = (file: string) => readFileSync(resolve(repo, file), "utf8");

const pagesDir = "apps/docs/content/docs/develop/(components)";
const pages = {
  en: read(`${pagesDir}/tabs.mdx`),
  ms: read(`${pagesDir}/tabs.ms.mdx`),
};
const story = read("apps/storybook/stories/tabs.stories.tsx");

// What each file's lists are named after: what their tabs switch between
const names = {
  en: "Forms of writing",
  ms: "Bentuk penulisan",
  story: "Car makers",
};

// Every sample with tabs in it that a reader copies, by where it is. The
// Anatomy blocks only show how the parts nest, so they're left out.
const samples = Object.entries({
  ...pages,
  story: commentText(metaComment(story)),
}).flatMap(([from, text]) =>
  codeBlocks(text)
    .filter(({ info, code }) => code.includes("<Tabs") && !/title=/.test(info))
    .map(({ code, line }) => ({ where: `${from}, line ${line}`, code })),
);

test("the samples are found", () => {
  expect(samples).toHaveLength(11);
});

/*========================================================================================================================*/
// Type-checking the samples

// A sample's imports, and the rest of it
function parts(code: string) {
  const imports = /^(?:\s*import\b[^;]*;)*/.exec(code)![0];
  return { imports, body: code.slice(imports.length) };
}

// The elements a sample shows, one after the other
function elements(body: string): string[] {
  const source = ts.createSourceFile(
    "sample.tsx",
    `<>${body}</>`,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const [statement] = source.statements;
  const fragment = (statement as ts.ExpressionStatement)
    .expression as ts.JsxFragment;
  return fragment.children
    .filter((child) => ts.isJsxElement(child))
    .map((child) => child.openingElement.tagName.getText());
}

// The errors in each sample, in a file of its own in this package. Some
// samples show several `<Tabs>` one after the other, which don't compile as
// one file without a parent (#342), so each sample is given one here, and
// "shows only whole `<Tabs>`" below keeps that from hiding a missing one.
function errors(): Map<string, string[]> {
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    noUnusedLocals: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    types: [],
  };
  const files = new Map(
    samples.map(({ where, code }, index) => {
      const { imports, body } = parts(code);
      return [
        resolve(root, `tabs-sample-${index}.tsx`),
        { where, text: `${imports}\nexport default () => <>${body}</>;` },
      ];
    }),
  );
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (file) => files.has(file) || fileExists(file);
  host.readFile = (file) => files.get(file)?.text ?? readFile(file);
  host.getSourceFile = (file, language, ...rest) =>
    files.has(file)
      ? ts.createSourceFile(file, files.get(file)!.text, language, true)
      : getSourceFile(file, language, ...rest);
  const program = ts.createProgram([...files.keys()], options, host);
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

const found = errors();

describe.each(samples)("the sample in $where", ({ where, code }) => {
  test("compiles, and imports only what it uses", () => {
    expect(found.get(where)).toEqual([]);
  });

  test("shows only whole `<Tabs>`", () => {
    expect(new Set(elements(parts(code).body))).toEqual(new Set(["Tabs"]));
  });

  test("has a tab for each panel, and a panel for each tab", () => {
    for (const [tabs] of code.matchAll(/<Tabs\s[\s\S]*?<\/Tabs>/g)) {
      const values = (part: string) =>
        [...tabs.matchAll(new RegExp(`<${part}\\b[^>]*value="(\\w+)"`, "g"))]
          .map(([, value]) => value)
          .sort();
      expect(values("TabsTrigger")).toEqual(values("TabsContent"));
      expect(values("TabsTrigger").length).toBeGreaterThan(1);
    }
  });
});

/*========================================================================================================================*/
// The names of the lists and their tabs

const example = read("apps/docs/components/tabs-example.tsx");
const [englishExample, malayExample] = example
  .slice(example.indexOf("function TabsListExample"))
  .split(") : (") as [string, string];

test.each([
  { from: "the English page", text: pages.en, name: names.en, atLeast: 13 },
  { from: "the Malay page", text: pages.ms, name: names.ms, atLeast: 14 },
  { from: "its previews", text: englishExample, name: names.en, atLeast: 1 },
  { from: "their Malay", text: malayExample, name: names.ms, atLeast: 1 },
  { from: "the stories", text: story, name: names.story, atLeast: 8 },
])(
  "each list in $from is named, and its tabs' names differ",
  ({ text, name, atLeast }) => {
    const lists = [
      ...text.matchAll(/<TabsList\b([^>]*)>([\s\S]*?)<\/TabsList>/g),
    ]
      .map(([, attributes, content]) => ({
        name: /aria-label="([^"]*)"/.exec(attributes!)?.[1],
        tabs: [
          ...content!.matchAll(/<TabsTrigger[^>]*>([\s\S]*?)<\/TabsTrigger>/g),
        ].map(([, tab]) =>
          tab!
            .replace(
              /<TabsCounter>[\s\S]*?<\/TabsCounter>|<[^>]*>|\{" "\}/g,
              "",
            )
            .replace(/^\s*\*/gm, "")
            .trim(),
        ),
      }))
      // The Anatomy blocks' lists hold no tab with a name
      .filter(({ tabs }) => tabs.length > 0);
    expect(lists.length).toBeGreaterThanOrEqual(atLeast);
    for (const list of lists) {
      expect(list.name).toBe(name);
      expect(list.tabs).toEqual([...new Set(list.tabs)]);
    }
  },
);

/*========================================================================================================================*/
// The pages

describe("the Tabs develop pages", () => {
  test("open each Preview/Code box on its preview", () => {
    for (const page of Object.values(pages)) {
      const boxes = page.match(/<FumaTabs\b[^>]*>/g)!;
      expect(boxes).toHaveLength(5);
      // fumadocs opens the first tab. A `defaultValue` it has no tab for
      // opens none.
      for (const box of boxes) expect(box).not.toContain("defaultValue");
    }
  });

  test("show each preview in the page's language", () => {
    const shared = /<Tabs(?:List|Content)Example\b[^>]*>/g;
    expect(pages.en.match(shared)!.length).toBeGreaterThan(20);
    for (const preview of pages.en.match(shared)!)
      expect(preview).not.toContain("lang");
    for (const preview of pages.ms.match(shared)!)
      expect(preview).toContain('lang="bm"');
  });

  test("have the same sections in both languages", () => {
    const levels = (page: string) =>
      page.match(/^#{2,} .+$/gm)!.map((heading) => heading.split(" ")[0]);
    const props = (page: string) => page.slice(page.indexOf("\n## Props"));
    expect(levels(pages.ms)).toEqual(levels(pages.en));
    expect(props(pages.ms).match(/^#+ .+$/gm)).toEqual(
      props(pages.en).match(/^#+ .+$/gm),
    );
  });
});
