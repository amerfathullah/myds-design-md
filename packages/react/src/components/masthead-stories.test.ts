// @vitest-environment happy-dom
//
// The LandingPage story shows a whole Masthead, and so does each sample in
// the Masthead story. They rendered `<Masthead />` alone, which has no flag,
// title or trigger, so it showed nothing, and one sample had content no
// trigger could open (#422).
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { act, createElement, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { computeAccessibleName } from "dom-accessibility-api";
import { expect, test } from "vitest";

import * as icons from "../icons";
import * as utils from "../utils";
import * as button from "./button";
import { codeBlocks, commentText, load, metaComment } from "./docs-samples";
import * as footer from "./footer";
import * as link from "./link";
import * as masthead from "./masthead";
import * as navbar from "./navbar";
import * as skiplink from "./skiplink";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const stories = resolve(__dirname, "../../../../apps/storybook/stories");
const pkg = "@amerfathullah/myds-react";

test("the landing page's Masthead is a region with a flag, a title and a trigger that opens it", async () => {
  const { default: LandingPage } = load(
    resolve(stories, "components/landingPage.tsx"),
    {
      react: React,
      "react/jsx-runtime": jsxRuntime,
      [`${pkg}/button`]: button,
      [`${pkg}/footer`]: footer,
      [`${pkg}/icon`]: icons,
      [`${pkg}/link`]: link,
      [`${pkg}/masthead`]: masthead,
      [`${pkg}/navbar`]: navbar,
      [`${pkg}/skiplink`]: skiplink,
      [`${pkg}/utils`]: utils,
    },
  ) as { default: ComponentType };
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  await act(async () => root.render(createElement(LandingPage)));

  const region = container.querySelector("#masthead")!;
  expect(region.getAttribute("role")).toBe("region");
  expect(computeAccessibleName(region)).toBe(
    "Official Malaysian Government Website",
  );
  expect(region.querySelector("svg")).not.toBeNull();
  const trigger = region.querySelector("button")!;
  expect(computeAccessibleName(trigger)).toBe("Here's how you know");
  expect(region.textContent).not.toContain(".gov.my");
  await act(async () => trigger.click());
  expect(region.textContent).toContain(".gov.my");

  await act(async () => root.unmount());
  container.remove();
});

test("each Masthead in the story's samples has a title and a trigger", () => {
  const code = codeBlocks(
    commentText(
      metaComment(
        readFileSync(resolve(stories, "masthead.stories.tsx"), "utf8"),
      ),
    ),
  )
    .map((block) => block.code)
    .join("\n");
  expect(code).not.toMatch(/<Masthead\s*\/>/);
  const mastheads = code.match(/<Masthead[\s>][\s\S]*?<\/Masthead>/g) ?? [];
  expect(mastheads.length).toBeGreaterThan(0);
  for (const sample of mastheads) {
    expect(sample).toContain("<MastheadTitle");
    expect(sample).toContain("<MastheadTrigger");
  }
});
