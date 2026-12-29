// `@tanstack/react-table` ships ES modules only, so the CommonJS build carries
// it (#435): every entry loads through `require` where Node, or Jest in its
// default mode, can't `require()` an ES module. The ESM build still imports
// it. What the build carries, it ships the licence of. It needs `pnpm build`
// first, and fails, rather than skips, without it.
/// <reference types="node" />
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, test } from "vitest";

const root = resolve(__dirname, "../..");
const dist = resolve(root, "dist");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  name: string;
  exports: Record<string, unknown>;
  files: string[];
};

const builtFiles = readdirSync(dist, { recursive: true, encoding: "utf8" });
const read = (file: string) => readFileSync(resolve(dist, file), "utf8");

// Requires every entry, and renders a table with the one that needs TanStack
const program = `
const { createElement } = require("react");
const { renderToString } = require("react-dom/server");
const attempt = (load) => {
  try {
    return load();
  } catch (error) {
    return error.code ?? String(error);
  }
};
const subpaths = ${JSON.stringify(
  Object.entries(pkg.exports)
    .filter(([, target]) => typeof target === "object")
    .map(([subpath]) => subpath),
)};
console.log(JSON.stringify({
  esModule: attempt(() => (require("@tanstack/react-table"), "loads")),
  entries: Object.fromEntries(subpaths.map((subpath) => [
    subpath,
    attempt(() => (require("${pkg.name}" + subpath.slice(1)), "loads")),
  ])),
  table: attempt(() => renderToString(createElement(
    require("${pkg.name}/data-table").DataTable,
    {
      data: [{ name: "Ali" }, { name: "Siti" }],
      columns: [{ accessorKey: "name", header: "Nama" }],
    },
  ))),
}));`;

describe("where `require()` can't load an ES module", () => {
  const { esModule, entries, table } = JSON.parse(
    execFileSync(
      process.execPath,
      ["--no-experimental-require-module", "--eval", program],
      { cwd: root, encoding: "utf8" },
    ),
  ) as { esModule: string; entries: Record<string, string>; table: string };

  test("TanStack Table itself doesn't load, so this tests what it says", () => {
    expect(esModule).toBe("ERR_REQUIRE_ESM");
  });

  test("every entry loads", () => {
    expect(Object.keys(entries)).toContain("./data-table");
    expect(
      Object.entries(entries).filter(([, outcome]) => outcome !== "loads"),
    ).toEqual([]);
  });

  test("DataTable renders its rows", () => {
    expect(table).toMatch(/Nama[\s\S]*Ali[\s\S]*Siti/);
  });
});

test("only the ESM build loads TanStack Table from its package", () => {
  const loads = builtFiles.filter(
    (file) =>
      /\.m?js$/.test(file) &&
      /(?:require\(|from |import )["']@tanstack\//.test(read(file)),
  );
  expect(loads).toEqual(["components/data-table.mjs"]);
});

// The packages whose code is in the built files, each with the folder it was
// built from, as the sourcemaps list them
const bundled = new Map(
  builtFiles
    .filter((file) => file.endsWith(".map"))
    .flatMap((file) => {
      const { sources } = JSON.parse(read(file)) as { sources: string[] };
      return sources.flatMap((source) => {
        const [, folder, name] =
          /^(.*\/node_modules\/((?:@[^/]+\/)?[^/]+))\//.exec(source) ?? [];
        return folder && name
          ? [[name, resolve(dist, dirname(file), folder)] as const]
          : [];
      });
    }),
);

test("the package ships the licence of every package built into it", () => {
  expect([...bundled.keys()].sort()).toEqual([
    "@tanstack/react-store",
    "@tanstack/react-table",
    "@tanstack/store",
    "@tanstack/table-core",
    "use-sync-external-store",
  ]);
  const notices = "THIRD-PARTY-LICENSES.md";
  expect(pkg.files).toContain(notices);
  const plain = (text: string) => text.replace(/\s+/g, " ").trim();
  const shipped = plain(readFileSync(resolve(root, notices), "utf8"));
  for (const [name, folder] of bundled) {
    expect(shipped).toContain(`\`${name}\``);
    expect(shipped, name).toContain(
      plain(readFileSync(resolve(folder, "LICENSE"), "utf8")),
    );
  }
});
