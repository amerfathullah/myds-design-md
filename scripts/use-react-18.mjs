// Puts this checkout on React 18, to run the package tests on it (#402):
//   pnpm react-18
//
// Everything in the repository otherwise runs on React 19. This overrides
// `react` and `react-dom` for the whole workspace, so the components, their
// tests and every dependency share one copy of React 18, and installs again.
// The version is the lockfile's: the style package's `react-18` and
// `react-dom-18`. It changes pnpm-workspace.yaml and pnpm-lock.yaml, which
// aren't to be committed. To go back:
//   git restore pnpm-workspace.yaml pnpm-lock.yaml && pnpm install
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const file = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));
const version = (workspace, name) =>
  createRequire(file(`packages/${workspace}/package.json`))(
    `${name}/package.json`,
  ).version;

const wanted = {
  react: version("style", "react-18"),
  "react-dom": version("style", "react-dom-18"),
};

const workspace = file("pnpm-workspace.yaml");
const settings = fs.readFileSync(workspace, "utf8");
if (/^overrides:/m.test(settings))
  throw new Error(
    "pnpm-workspace.yaml already has `overrides`. If this script added them, this checkout is on React 18. If not, teach this script to add its own to them.",
  );
fs.writeFileSync(
  workspace,
  `${settings.trimEnd()}\noverrides:\n${Object.entries(wanted)
    .map((entry) => `  ${entry.join(": ")}\n`)
    .join("")}`,
);

// In CI, pnpm would otherwise refuse to change the lockfile
execFileSync("pnpm", ["install", "--no-frozen-lockfile"], {
  cwd: file("."),
  stdio: "inherit",
});

// No other React is left for the components or a dependency to load, or the
// tests would run on it, or on two at once
const locked = fs.readFileSync(file("pnpm-lock.yaml"), "utf8");
for (const [name, only] of Object.entries(wanted)) {
  const versions = new Set(
    [...locked.matchAll(new RegExp(`^  ${name}@([^:(]+).*:`, "gm"))].map(
      ([, found]) => found,
    ),
  );
  if (versions.size !== 1 || !versions.has(only))
    throw new Error(
      `Expected ${name} ${only} alone, but the lockfile has ${[...versions].join(", ") || "none"}.`,
    );
}
const installed = version("react", "react");
if (installed !== wanted.react)
  throw new Error(
    `Expected the react package to have React ${wanted.react}, but it has ${installed}.`,
  );
console.log(`This checkout is on React ${installed}.`);
