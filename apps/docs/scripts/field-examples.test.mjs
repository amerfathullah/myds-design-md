// The Input and TextArea pages once showed fields with no label (#336), and
// the Select pages a search field and a button inside the list, which the
// keyboard can't reach (#348). So this holds every field on the Input and
// TextArea pages to a Label of its own, each Code tab to its Preview, and the
// list's header and footer to plain text, on the English and Malay pages. The
// Malay TextArea page also kept English placeholders and headings (#350).
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const read = (file) =>
  fs.readFileSync(
    new URL(`../content/docs/develop/(components)/${file}`, import.meta.url),
    "utf8",
  );

// Each example's Preview and Code tab, as the code they show: without the
// imports the Code tab starts with, indentation or blank lines
const code = (source) =>
  source
    .replace(/^\s*import .*;$/gm, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
// The Controlled preview is a component that holds the state its Code tab shows
const controlled = (preview) =>
  preview.replace(
    /^([\s\S]*?)<ControlledInput id="([^"]+)" initialValue="([^"]+)" \/>/,
    (_, before, id, value) =>
      `const [value, setValue] = useState("${value}");\n${before}<Input id="${id}" value={value} onChange={(e) => setValue(e.target.value)} />`,
  );
const examples = (source) =>
  [
    ...source.matchAll(
      /<Tab value="(?:Preview|Pratonton)"[^>]*>\n([\s\S]*?)<\/Tab>\s*<Tab value="(?:Code|Kod)">\s*```tsx\n([\s\S]*?)```/g,
    ),
  ].map(([, preview, tab]) => ({
    preview: controlled(code(preview)),
    tab: code(tab),
  }));

// The ids of the elements named `tag` in `source`, or, for a Label, of the
// fields they name
const ids = (source, tag, attribute) =>
  [...source.matchAll(new RegExp(`<${tag}\\s([^>]*)`, "g"))].map(
    ([, attributes]) =>
      new RegExp(`\\b${attribute}="([^"]+)"`).exec(attributes)?.[1],
  );

for (const [page, tag, count] of [
  ["input", "Input", 7],
  ["text-area", "TextArea", 4],
])
  for (const file of [`${page}.mdx`, `${page}.ms.mdx`]) {
    const source = read(file);

    test(`${file}: each Code tab shows its Preview's code`, () => {
      const found = examples(source);
      assert.equal(found.length, count);
      for (const { preview, tab } of found) assert.equal(tab, preview);
    });

    test(`${file}: a Label names each field, and no id repeats or is a heading's`, () => {
      const previews = examples(source)
        .map(({ preview }) => preview)
        .join("\n");
      const fields = ids(previews, tag, "id");
      assert.ok(fields.length > count);
      assert.deepEqual(ids(previews, "Label", "htmlFor"), fields);
      const headings = [...source.matchAll(/^#+ (.+)$/gm)].map(([, text]) =>
        text.toLowerCase().replaceAll(" ", "-"),
      );
      const all = [...fields, ...headings];
      assert.deepEqual(
        fields.filter((id) => all.indexOf(id) !== all.lastIndexOf(id)),
        [],
      );
    });

    test(`${file}: the anatomy shows a Label that names its field`, () => {
      const [, anatomy] = /title="Anatom[yi]"\n([\s\S]*?)```/.exec(source);
      const fields = ids(anatomy, tag, "id");
      assert.equal(fields.length, 1);
      assert.ok(fields[0]);
      assert.deepEqual(ids(anatomy, "Label", "htmlFor"), fields);
    });
  }

for (const file of ["select.mdx", "select.ms.mdx"])
  test(`${file}: the examples' SelectHeader and SelectFooter hold only text`, () => {
    const parts = [
      ...read(file).matchAll(
        /<Select(Header|Footer)>\n([\s\S]*?)<\/Select\1>/g,
      ),
    ];
    assert.equal(parts.length, 4);
    for (const [, , content] of parts)
      assert.match(content.trim(), /^<p className="[^"]*">[^<>{}]+<\/p>$/);
  });

test("text-area.ms.mdx: no placeholder or heading is the English page's", () => {
  const texts = (source) => [
    ...[...source.matchAll(/placeholder="([^"]*)"/g)].map(([, text]) => text),
    ...[...source.matchAll(/^###? (.+)$/gm)].map(([, text]) => text),
  ];
  const english = texts(read("text-area.mdx"));
  const malay = texts(read("text-area.ms.mdx"));
  assert.equal(malay.length, english.length);
  // Props is the heading on every Malay page, and TextArea is the code's name
  assert.deepEqual(
    malay.filter((text) => english.includes(text)),
    ["Props", "TextArea"],
  );
});
