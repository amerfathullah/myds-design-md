// Nine develop pages' Controlled examples passed a state prop with no handler,
// so they never changed, and their Props tables gave the handlers and values
// the wrong types (#347).
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import { contentDir, pages } from "./docs-pages.mjs";

// Each opening tag of a component in `source`: its line, name and attributes,
// with what's inside each `{…}` left out
function* tags(source) {
  for (const { index, 0: open, 1: name } of source.matchAll(
    /<([A-Z][\w.]*)(?=[\s/>])/g,
  )) {
    let depth = 0;
    let quote = "";
    let attributes = "";
    for (const char of source.slice(index + open.length)) {
      if (quote) {
        if (char === quote) quote = "";
        continue;
      }
      if (depth === 0 && char === ">") break;
      if (char === '"') quote = char;
      else if (char === "}") depth--;
      if (depth === 0) attributes += char;
      if (char === "{") depth++;
    }
    yield {
      line: source.slice(0, index).split("\n").length,
      name,
      props: new Set(attributes.match(/[\w-]+(?==)|[\w-]+/g)),
    };
  }
}

// The components whose `value` is their state. An item, such as a Tab or a
// RadioButton, has a `value` that never changes.
const valued =
  /^(Input|InputOTP|TextArea|CharacterCount|PasswordInput|DateField|TimeField|DatePicker|DateRangePicker|Radio|Select|Combobox|FileUpload|WysiwygEditor|SearchBarInput)$/;
const handlers = {
  value: ["onChange", "onValueChange"],
  checked: ["onCheckedChange"],
  open: ["onOpenChange"],
};

test("each example that sets a component's state handles its changes", () => {
  let found = 0;
  const stuck = pages.flatMap(({ file }) => {
    if (!file.startsWith("develop/(components)/")) return [];
    const source = fs.readFileSync(`${contentDir}${file}`, "utf8");
    return [...tags(source)].flatMap(({ line, name, props }) =>
      Object.entries(handlers).flatMap(([state, names]) => {
        if (!props.has(state) || (state === "value" && !valued.test(name)))
          return [];
        // One that is disabled can't change, SearchBarResults only shows what
        // its `open` says, and the browser opens and closes Details itself
        if (
          props.has("disabled") ||
          ["SearchBarResults", "Details"].includes(name)
        )
          return [];
        found++;
        return names.some((handler) => props.has(handler))
          ? []
          : [`${file}:${line}: <${name} ${state}>`];
      }),
    );
  });
  assert.ok(found >= 12, `found only ${found}`);
  assert.deepEqual(stuck, []);
});

const event = "(event: ChangeEvent<HTMLInputElement>) => void";
const date = { type: "string", typeDescription: "yyyy-mm-dd" };
for (const [page, rows] of Object.entries({
  input: { onChange: { type: event } },
  "date-field": { onChange: { type: event }, value: date, defaultValue: date },
  "date-picker": {
    onValueChange: { type: "(date: Date) => void" },
    value: { type: "Date" },
    defaultValue: { type: "Date" },
  },
  "daterange-picker": {
    onValueChange: { type: "(date: DateRange) => void" },
    value: { type: "DateRange" },
    defaultValue: { type: "DateRange" },
  },
}))
  for (const file of [`${page}.mdx`, `${page}.ms.mdx`])
    test(`${file}: the Props table gives the state and its handler their types`, () => {
      const source = fs.readFileSync(
        `${contentDir}develop/(components)/${file}`,
        "utf8",
      );
      for (const [prop, row] of Object.entries(rows)) {
        const found = [
          ...source.matchAll(
            new RegExp(`^    ${prop}: \\{\\n([\\s\\S]*?)^    \\}`, "gm"),
          ),
        ];
        assert.equal(found.length, 1, prop);
        const { description, ...rest } = Object.fromEntries(
          [...found[0][1].matchAll(/(\w+):\s*"([^"]*)"/g)].map(
            ([, key, value]) => [key, value],
          ),
        );
        assert.ok(description);
        assert.deepEqual(rest, row, prop);
      }
    });

test("the DateField pages name no `onValueChange`, which it doesn't have", () => {
  for (const file of ["date-field.mdx", "date-field.ms.mdx"])
    assert.doesNotMatch(
      fs.readFileSync(`${contentDir}develop/(components)/${file}`, "utf8"),
      /onValueChange/,
    );
});
