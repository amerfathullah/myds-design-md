// Reads the code samples the docs pages and the stories' doc comments show,
// for the tests that check them (`toast.dist.test.ts`, `radio-docs.test.ts`,
// `sample-imports.dist.test.ts`, `tabs-samples.dist.test.ts`).
// It's a `.ts` file, so the build, which takes `src/components/**/*.tsx` as
// entries, leaves it out.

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
