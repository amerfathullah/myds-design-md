// Every icon a component draws must be hidden from assistive technology, since
// an icon has no name of its own (ADR-0013, #532). This reads the components'
// source, so it covers an icon that no test renders. It finds each JSX tag of
// an icon imported from the icon entry or the national marks, and each inline
// `<svg>`, and checks that it, or an element around it in the same function,
// has `aria-hidden`. It can't see an icon held in a variable or passed in by
// an author: `decorative-icons.test.ts` renders those.
/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";

// Icons with no `aria-hidden` around them in the source, each with the reason
// that's allowed. Take an entry out once its icon has one.
const exceptions: Record<string, string> = {
  "alert-dialog.tsx CheckCircleIcon": "a status icon, left to #388",
  "alert-dialog.tsx InfoIcon": "a status icon, left to #388",
  "alert-dialog.tsx WarningCircleIcon": "a status icon, left to #388",
  "alert-dialog.tsx WarningDiamondIcon": "a status icon, left to #388",
  "select.tsx CheckCircleFillIcon": "Radix's ItemIndicator hides it",
  "theme-switch.tsx DesktopIcon": "`styledIcon` hides it",
  "theme-switch.tsx MoonIcon": "`styledIcon` hides it",
  "theme-switch.tsx SunIcon": "`styledIcon` hides it",
};

const iconModule = /^\.\.\/(icons|national-marks)(\/|$)/;

type Tag = ts.JsxOpeningElement | ts.JsxSelfClosingElement;

// Whether `tag` has a literal `aria-hidden`: bare, `"true"` or `{true}`
const hides = (tag: Tag) =>
  tag.attributes.properties.some((attribute) => {
    if (!ts.isJsxAttribute(attribute)) return false;
    if (attribute.name.getText() !== "aria-hidden") return false;
    const value = attribute.initializer;
    if (!value) return true;
    if (ts.isStringLiteral(value)) return value.text === "true";
    return (
      ts.isJsxExpression(value) &&
      value.expression?.kind === ts.SyntaxKind.TrueKeyword
    );
  });

// The icons `source` draws, by the name each is drawn under: every one, and
// those with no `aria-hidden` on or around them
function iconsIn(source: string) {
  const file = ts.createSourceFile(
    "component.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const icons = new Set(["svg"]);
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    if (!iconModule.test((statement.moduleSpecifier as ts.StringLiteral).text))
      continue;
    const { name, namedBindings } = statement.importClause ?? {};
    if (name) icons.add(name.text);
    if (namedBindings && ts.isNamedImports(namedBindings))
      for (const element of namedBindings.elements)
        icons.add(element.name.text);
  }

  const all: string[] = [];
  const exposed: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      icons.has(node.tagName.getText())
    ) {
      let hidden = hides(node);
      for (
        let around: ts.Node = node.parent;
        !hidden && around && !ts.isFunctionLike(around);
        around = around.parent
      )
        hidden = ts.isJsxElement(around) && hides(around.openingElement);
      all.push(node.tagName.getText());
      if (!hidden) exposed.push(node.tagName.getText());
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { all, exposed };
}

describe("the components", () => {
  const found = readdirSync(__dirname)
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => ({
      name,
      ...iconsIn(readFileSync(resolve(__dirname, name), "utf8")),
    }));

  test("hide every icon they draw, but for the exceptions", () => {
    const exposed = found.flatMap(({ name, exposed }) =>
      exposed.map((icon) => `${name} ${icon}`),
    );
    expect(exposed.sort()).toEqual(Object.keys(exceptions).sort());
  });

  // So the check above can't pass by finding nothing
  test("draw icons this check can see", () => {
    expect(found.find(({ name }) => name === "callout.tsx")!.all).toContain(
      "CrossIcon",
    );
  });
});

describe("the check", () => {
  const exposedIn = (body: string) =>
    iconsIn(`
      import { CrossIcon, InfoIcon as Info } from "../icons";
      import { CheckIcon } from "../icons/check";
      import { MalaysiaFlag } from "../national-marks/malaysia-flag";
      import { Button } from "./button";
      ${body}
    `).exposed;

  test.each([
    ["an icon", "const A = () => <CrossIcon />;", ["CrossIcon"]],
    ["a renamed icon", "const A = () => <Info />;", ["Info"]],
    ["an icon's own module", "const A = () => <CheckIcon />;", ["CheckIcon"]],
    ["the flag", "const A = () => <MalaysiaFlag />;", ["MalaysiaFlag"]],
    ["an inline svg", "const A = () => <svg><path /></svg>;", ["svg"]],
    [
      "an icon in an element that isn't hidden",
      'const A = () => <Button aria-label="Close"><CrossIcon /></Button>;',
      ["CrossIcon"],
    ],
    [
      "an icon with `aria-hidden` false",
      "const A = () => <CrossIcon aria-hidden={false} />;",
      ["CrossIcon"],
    ],
    [
      "each icon of a condition",
      "const A = () => <b>{x ? <CrossIcon aria-hidden /> : <Info />}</b>;",
      ["Info"],
    ],
    [
      "an icon whose function is called inside a hidden element",
      "const A = () => <b aria-hidden>{draw(() => <CrossIcon />)}</b>;",
      ["CrossIcon"],
    ],
  ])("finds %s", (_, body, exposed) => {
    expect(exposedIn(body)).toEqual(exposed);
  });

  test.each([
    ["`aria-hidden`", "const A = () => <CrossIcon aria-hidden />;"],
    [
      '`aria-hidden="true"`',
      'const A = () => <CrossIcon aria-hidden="true" />;',
    ],
    [
      "`aria-hidden={true}`",
      "const A = () => <CrossIcon aria-hidden={true} />;",
    ],
    [
      "a hidden element around it",
      "const A = () => <b aria-hidden><i>{x && <CrossIcon />}</i></b>;",
    ],
  ])("passes an icon with %s", (_, body) => {
    expect(exposedIn(body)).toEqual([]);
  });

  test("passes a component that isn't an icon", () => {
    expect(exposedIn("const A = () => <Button />;")).toEqual([]);
  });
});
