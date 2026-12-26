// @vitest-environment happy-dom
//
// Each Input and TextArea story names its field, and each field in their code
// samples has a Label. The stories once had only a placeholder, which axe takes
// for a label, so Storybook's accessibility test passed them, and the samples'
// fields had no name at all (#345). `computeAccessibleName` doesn't read the
// placeholder.
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, describe, expect, test } from "vitest";

import { codeBlocks, commentText, load, metaComment } from "./docs-samples";
import * as input from "./input";
import * as textarea from "./textarea";

const storybook = resolve(__dirname, "../../../../apps/storybook");
const storyFile = (name: string) =>
  resolve(storybook, `stories/${name}.stories.tsx`);

type Args = Record<string, unknown>;

const icon = { __esModule: true, default: () => null };

const stories = (name: string) => {
  const { default: meta, ...named } = load(storyFile(name), {
    react: React,
    "react/jsx-runtime": jsxRuntime,
    "storybook/test": { fn: () => () => {} },
    "../utils": load(resolve(storybook, "utils/index.ts"), {}),
    "../react/arrow-back": icon,
    "../react/arrow-forward": icon,
    "@amerfathullah/myds-react/input": input,
    "@amerfathullah/myds-react/textarea": textarea,
  }) as { default: { args: Args; component: ComponentType } } & Record<
    string,
    { args?: Args }
  >;
  return Object.entries(named).map(([story, { args }]) => {
    const all: Args = { ...meta.args, ...args };
    // Storybook maps the "Default" option to no children
    if (all.children === "Default") all.children = null;
    return { story, element: createElement(meta.component, all) };
  });
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe.each([
  { name: "input", tag: "Input", field: "Name", count: 9, samples: 3 },
  { name: "textarea", tag: "TextArea", field: "Message", count: 6, samples: 1 },
])("the $tag stories", ({ name, tag, field, count, samples }) => {
  test("name each field, not only with its placeholder", () => {
    const names = stories(name).map(({ story, element }) => {
      document.body.innerHTML = renderToStaticMarkup(element);
      const [shown, ...others] = document.querySelectorAll("input, textarea");
      expect(others).toEqual([]);
      expect(shown!.getAttribute("placeholder")).toBeTruthy();
      return [story, computeAccessibleName(shown!)];
    });
    expect(names).toHaveLength(count);
    // The RM field is a sum
    expect(names).toEqual(
      names.map(([story]) => [
        story,
        story === "PrependInput" ? "Amount" : field,
      ]),
    );
  });

  test("show a Label for each field in their sample, and say to add one", () => {
    const text = commentText(
      metaComment(readFileSync(storyFile(name), "utf8")),
    );
    const code = codeBlocks(text)
      .map((block) => block.code)
      .join("\n");
    const ids = (element: string, attribute: string) =>
      [...code.matchAll(new RegExp(`<${element}(?=[\\s/>])([^>]*)`, "g"))].map(
        ([, attributes]) =>
          new RegExp(`\\b${attribute}="([^"]+)"`).exec(attributes!)?.[1],
      );
    const fields = ids(tag, "id");
    expect(fields).toHaveLength(samples);
    expect(fields).not.toContain(undefined);
    expect(new Set(fields).size).toBe(samples);
    expect(ids("Label", "htmlFor")).toEqual(fields);
    expect(text).toMatch(
      /^Name .* with a `Label` \(`htmlFor`\) and pass the matching `id`\.$/m,
    );
  });
});
