// The docs site's pages and their code samples, for the tests that check all of
// them
import fs from "node:fs";
import { fileURLToPath } from "node:url";

export const contentDir = fileURLToPath(
  new URL("../content/docs/", import.meta.url),
);

// Every page: its file under content/docs, language, address without the
// language, and source, with its code blocks blanked out line by line
export const pages = fs
  .globSync("**/*.mdx", { cwd: contentDir })
  .sort()
  .map((file) => ({
    file,
    lang: file.endsWith(".ms.mdx") ? "ms" : "en",
    // The name of a folder in brackets isn't part of the address
    url: `/docs/${file}`
      .replace(/\([^)]*\)\//g, "")
      .replace(/(\/index)?(\.ms)?\.mdx$/, ""),
    source: fs
      .readFileSync(`${contentDir}${file}`, "utf8")
      .replace(/^([ \t]*)(`{3,})[\s\S]*?^[ \t]*\2`*[ \t]*$/gm, (code) =>
        code.replace(/[^\n]/g, ""),
      ),
  }));

// Every `tsx` and `jsx` code block on every page: its page's file, the line
// its fence opens on, and its code
export const samples = pages.flatMap(({ file }) => {
  const text = fs.readFileSync(`${contentDir}${file}`, "utf8");
  return [
    ...text.matchAll(
      /^[ \t]*(`{3,})[ \t]*[tj]sx\b.*\n([\s\S]*?)^[ \t]*\1`*[ \t]*$/gm,
    ),
  ].map(({ index, 2: code }) => ({
    file,
    line: text.slice(0, index).split("\n").length,
    code,
  }));
});
