// The Malaysia flag is the one national mark in the package, and it's private to
// the Masthead (ADR-0007). It isn't an icon, so it stays out of the icon
// generator's directories: the generator rebuilds the icon directory from the
// SVG sources, writing a component for each SVG and a barrel that re-exports
// them all, so a mark in the sources would come back from a regeneration as a
// plain icon.
/// <reference types="node" />
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { MastheadHeader } from "../components/masthead";
import * as icons from "../icons";
import { MalaysiaFlag } from "./malaysia-flag";
import {
  jataNegaraPattern,
  markNames,
  mastheadFlagProps,
} from "./national-marks-test-cases";

const src = resolve(__dirname, "..");

describe("the icon generator's directories hold no national mark", () => {
  test.each(["svg/icons", "icons"])("%s", (directory) => {
    const files = readdirSync(resolve(src, directory));
    expect(files.length).toBeGreaterThan(200);
    expect(
      files.filter(
        (file) =>
          file.startsWith("malaysia-flag") || jataNegaraPattern.test(file),
      ),
    ).toEqual([]);
  });
});

test("the flag's SVG is the only one beside the icon sources", () => {
  expect(readdirSync(resolve(src, "svg/national-marks"))).toEqual([
    "malaysia-flag.svg",
  ]);
});

test("no source file is the Jata Negara's", () => {
  const files = readdirSync(src, { recursive: true, encoding: "utf8" });
  expect(files.filter((file) => jataNegaraPattern.test(file))).toEqual([]);
});

test("`/icon` exports neither mark", () => {
  expect(Object.keys(icons).filter((name) => markNames.includes(name))).toEqual(
    [],
  );
});

test("the Masthead's header shows the flag", () => {
  expect(
    renderToStaticMarkup(
      createElement(MastheadHeader, null, "An official website"),
    ),
  ).toContain(
    renderToStaticMarkup(createElement(MalaysiaFlag, mastheadFlagProps)),
  );
});
