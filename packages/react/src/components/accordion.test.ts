// @vitest-environment happy-dom
// `disabled` on an Accordion, an AccordionItem or an AccordionTrigger only
// adds: a trigger's own `false` or `undefined`, which a wrapper that forwards
// an optional `disabled` passes, doesn't enable a section that its item or
// Accordion disables (#432). accordion-disabled.test.mjs in the style package
// checks the look, and Tab and clicks in a browser.
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, test } from "vitest";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

type Disabled = { disabled?: boolean | undefined };

let unmount = async () => {};
afterEach(() => unmount());

// Clicks the trigger of a closed section whose parts get these props. Returns
// whether the trigger is disabled, and whether the section is then open.
async function press(root: Disabled, item: Disabled, trigger: Disabled) {
  const container = document.body.appendChild(document.createElement("div"));
  const reactRoot = createRoot(container);
  unmount = async () => {
    await act(async () => reactRoot.unmount());
    container.remove();
  };
  await act(async () =>
    reactRoot.render(
      createElement(
        Accordion,
        { type: "multiple", ...root },
        createElement(
          AccordionItem,
          { value: "a", ...item },
          createElement(AccordionTrigger, trigger, "Section"),
          createElement(AccordionContent, null, "Content"),
        ),
      ),
    ),
  );
  const button = container.querySelector("button")!;
  await act(async () => button.click());
  return {
    disabled: button.disabled,
    open: button.getAttribute("aria-expanded") === "true",
  };
}

const shut = { disabled: true, open: false };
const opens = { disabled: false, open: true };
const on = { disabled: true };

describe.each([
  ["`disabled={undefined}`", { disabled: undefined }],
  ["`disabled={false}`", { disabled: false }],
])("An AccordionTrigger with %s", (_, trigger) => {
  test("stays disabled under a disabled AccordionItem or Accordion", async () => {
    expect(await press({}, on, trigger)).toEqual(shut);
    await unmount();
    expect(await press(on, {}, trigger)).toEqual(shut);
  });

  test("opens its section in an enabled AccordionItem", async () => {
    expect(await press({}, {}, trigger)).toEqual(opens);
  });
});

test("`disabled` on an AccordionTrigger alone disables it", async () => {
  expect(await press({}, {}, on)).toEqual(shut);
});
