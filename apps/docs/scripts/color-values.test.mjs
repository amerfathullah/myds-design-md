// The colour guideline once gave its values only in images (Known Gaps in
// DESIGN.md), so nothing could check them against the code. Its "Colour
// values" tables give them in text, on the English and Malay pages, and this
// holds every one to the theme files the library uses.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");
const theme = (file) =>
  read(`../../../packages/style/styles/theme/${file}.css`);
const page = (file) =>
  read(`../content/docs/design/(foundation)/${file}`).split(
    /^## (?:Colour values|Nilai warna)$/m,
  )[1];

// The cells of each table row whose first cell matches `first`
const rows = (source, first) =>
  source
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) =>
      line
        .slice(1, -1)
        .split("|")
        .map((cell) => cell.trim().replaceAll("`", "")),
    )
    .filter(([cell]) => first.test(cell));

const hex = (channels) =>
  `#${channels
    .split(" ")
    .map((channel) => Number(channel).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;

const primitives = Object.fromEntries(
  [...theme("color").matchAll(/--_([\w-]+): ([\d ]+);/g)].map(
    ([, name, channels]) => [name, hex(channels)],
  ),
);

// Each token's value as the tables write it: `gray-100` or `gray-100 (40%)`
const tokens = (file) =>
  Object.fromEntries(
    [
      ...theme(file).matchAll(
        /--((?:bg|txt|otl|fr)-[\w-]+): var\(--_([\w-]+)\)(?: \/ ([\d.]+))?;/g,
      ),
    ].map(([, name, primitive, alpha]) => [
      name,
      alpha ? `${primitive} (${alpha * 100}%)` : primitive,
    ]),
  );

for (const file of ["color.mdx", "color.ms.mdx"]) {
  const [values] = page(file).split(
    /^### (?:Where the images differ|Perbezaan dengan imej)$/m,
  );

  test(`${file} gives every primitive colour's value as the preset has it`, () => {
    const [[, ...families]] = rows(values, /^(Step|Langkah)$/);
    const found = Object.fromEntries(
      rows(values, /^\d+$/).flatMap(([step, ...cells]) =>
        cells
          .map((cell, i) => [`${families[i]}-${step}`, cell])
          .filter(([, cell]) => cell !== "—"),
      ),
    );
    for (const name of ["white", "black"])
      found[name] = values.match(
        new RegExp(`\`${name}\` \\w+ \`(#\\w{6})\``),
      )[1];
    assert.deepEqual(found, primitives);
  });

  test(`${file} gives every colour token's value in both themes`, () => {
    const light = tokens("light");
    const dark = tokens("dark");
    assert.deepEqual(
      Object.fromEntries(
        rows(values, /^(bg|txt|otl|fr)-/).map(([name, ...cells]) => [
          name,
          cells,
        ]),
      ),
      Object.fromEntries(
        Object.keys(light).map((name) => [name, [light[name], dark[name]]]),
      ),
    );
  });
}
