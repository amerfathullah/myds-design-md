// The accessibility guide's modal example once had no name (#338). Its
// Dropdown example used the same ids in every copy, and left the selection out
// of its button's name (#353). So this renders both, as the code the English
// and Malay pages show, and checks their ids, names and text.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const pages = {
  "accessibility.mdx": {
    title: "Delete file?",
    placeholder: "Select an option",
  },
  "accessibility.ms.mdx": {
    title: "Padam fail?",
    placeholder: "Pilih satu pilihan",
  },
};

// The one jsx example on the page `file` that has `text` in it
function example(file, text) {
  const source = fs.readFileSync(
    new URL(
      `../content/docs/develop/(getting-started)/${file}`,
      import.meta.url,
    ),
    "utf8",
  );
  const found = [...source.matchAll(/^```jsx\n([\s\S]*?)^```/gm)]
    .map(([, code]) => code)
    .filter((code) => code.includes(text));
  assert.equal(found.length, 1, `examples with ${text}`);
  return found[0];
}

// Runs `code`, with nothing for the `{ ... }` it leaves out. Every state it
// keeps is `true`, so what it opens is open.
function run(code) {
  const { outputText, diagnostics } = ts.transpileModule(
    code.replaceAll("{ ... }", "{}"),
    {
      compilerOptions: {
        jsx: ts.JsxEmit.React,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ESNext,
      },
      reportDiagnostics: true,
    },
  );
  assert.deepEqual(diagnostics, []);
  const hooks = {
    ...React,
    React,
    useState: () => [true, () => {}],
  };
  const names = ["React", "useEffect", "useId", "useRef", "useState"];
  return new Function(...names, outputText)(...names.map((n) => hooks[n]));
}

const text = (html) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
const attribute = (tag, name) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

// The name `aria-labelledby` gives the element whose opening tag is `tag`. The
// elements it points at hold only text.
function nameOf(html, tag) {
  const ids = attribute(tag, "aria-labelledby")?.split(" ") ?? [];
  return ids
    .map((id) => {
      const [labels, ...rest] = [
        ...html.matchAll(/<(\w+)[^>]*?\sid="([^"]*)"[^>]*>([^<]*)<\/\1>/g),
      ].filter((match) => match[2] === id);
      assert.ok(labels, `nothing has the id ${id}`);
      assert.deepEqual(rest, [], `more than one element has the id ${id}`);
      return text(labels[3]);
    })
    .join(" ");
}

const tags = (html, pattern) =>
  [...html.matchAll(/<\w+[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => pattern.test(tag));

for (const [file, { title, placeholder }] of Object.entries(pages)) {
  test(`${file}: the modal example's title names its dialog, which a script can focus`, () => {
    const code = `const isOpen = true;\n${example(file, "modalRef")}`;
    const html = renderToStaticMarkup(React.createElement(() => run(code)));
    const [dialog, ...others] = tags(html, /role="dialog"/);
    assert.deepEqual(others, []);
    assert.equal(nameOf(html, dialog), title);
    assert.equal(attribute(dialog, "tabindex"), "-1");
  });

  test(`${file}: two of the Dropdown example share no id, and each is named by its own label and selection`, () => {
    const Dropdown = run(
      `${example(file, "const Dropdown")}\nreturn Dropdown;`,
    );
    const options = [
      { value: "my", label: "Malaysia" },
      { value: "sg", label: "Singapore" },
    ];
    const html = renderToStaticMarkup(
      React.createElement(
        "main",
        null,
        React.createElement(Dropdown, {
          label: "Country",
          options,
          selectedOption: "my",
        }),
        React.createElement(Dropdown, { label: "State", options }),
      ),
    );

    const ids = [...html.matchAll(/\sid="([^"]*)"/g)].map(([, id]) => id);
    assert.deepEqual(ids, [...new Set(ids)]);
    assert.deepEqual(
      tags(html, /^<button/).map((tag) => nameOf(html, tag)),
      ["Country Malaysia", `State ${placeholder}`],
    );
    assert.deepEqual(
      [...html.matchAll(/<button[\s\S]*?<\/button>/g)].map(([b]) => text(b)),
      ["Country: Malaysia", `State: ${placeholder}`],
    );
    assert.deepEqual(
      tags(html, /role="listbox"/).map((tag) => nameOf(html, tag)),
      ["Country", "State"],
    );
    // Its keys work only if an option can take focus and the list handles them
    for (const option of tags(html, /role="option"/))
      assert.equal(attribute(option, "tabindex"), "-1");
    assert.match(
      example(file, "const Dropdown"),
      /role="listbox"[^>]*onKeyDown=\{handleKeyDown\}/,
    );
  });
}
