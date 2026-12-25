// @vitest-environment happy-dom
// Checkbox renders its own indicator inside its own button, so its props type
// takes no `children` or `asChild` (#330). The type test covers the type; this
// covers a caller TypeScript doesn't check.
import { act, createElement, type ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, describe, expect, test } from "vitest";

import { Checkbox } from "./checkbox";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

type CheckboxProps = ComponentProps<typeof Checkbox>;

const unmounts: (() => Promise<void>)[] = [];

afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
});

// Mounts a Checkbox with `props` on the page, and returns its container
async function mount(props: CheckboxProps) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(createElement(Checkbox, props)));
  return container;
}

// With `asChild`, Radix rendered Checkbox's indicator in place of the button,
// and the indicator renders only while the checkbox is checked
describe("an untyped asChild on Checkbox", () => {
  test.each([
    ["unchecked", false],
    ["checked", true],
  ])("still renders the one named button, %s", async (_, defaultChecked) => {
    const container = await mount({
      "aria-label": "Setuju",
      defaultChecked,
      asChild: true,
    } as CheckboxProps);
    const boxes = container.querySelectorAll('[role="checkbox"]');
    expect(boxes).toHaveLength(1);
    expect(boxes[0]!.tagName).toBe("BUTTON");
    expect(boxes[0]!.getAttribute("aria-checked")).toBe(String(defaultChecked));
    expect(computeAccessibleName(boxes[0]!)).toBe("Setuju");
  });
});
