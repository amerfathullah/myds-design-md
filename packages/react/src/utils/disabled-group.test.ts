// @vitest-environment happy-dom
//
// Radio and TabsList leave the Tab order while every option is `:disabled`
// (#429). packages/style's disabled-group.test.mjs checks where Tab stops, in
// Chromium. This checks that a consumer's test, which changes `disabled` in a
// synchronous `act`, sees the change and no "not wrapped in act" warning from
// the hook's observer, which runs after.
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Radio, RadioButton, RadioItem } from "../components/radio";
import { Tabs, TabsList, TabsTrigger } from "../components/tabs";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

const values = ["one", "two"];

// Each control with a native `disabled` on its options, which Radix doesn't
// see in TabsTrigger's `asChild`, so the hook is what takes TabsList out
const controls: [string, string, (disabled: boolean) => ReactElement][] = [
  [
    "Radio",
    "radiogroup",
    (disabled) =>
      createElement(
        Radio,
        { defaultValue: "one" },
        values.map((value) =>
          createElement(
            RadioItem,
            { key: value },
            createElement(RadioButton, { value, disabled }),
          ),
        ),
      ),
  ],
  [
    "TabsList",
    "tablist",
    (disabled) =>
      createElement(
        Tabs,
        { defaultValue: "one" },
        createElement(
          TabsList,
          null,
          values.map((value) =>
            createElement(
              TabsTrigger,
              { key: value, value, asChild: true },
              createElement("button", { disabled }, value),
            ),
          ),
        ),
      ),
  ],
];

test.each(controls)(
  "%s: options disabled and enabled in a synchronous `act` change its tabindex there, with nothing logged",
  async (_, role, control) => {
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    const tabIndex = () =>
      container.querySelector(`[role=${role}]`)!.getAttribute("tabindex");
    const seen = [];
    for (const disabled of [false, true, false, true]) {
      act(() => root.render(control(disabled)));
      seen.push(tabIndex());
      // Past the observer's callback
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(tabIndex()).toBe(seen.at(-1));
    }
    expect(seen).toEqual(["0", "-1", "0", "-1"]);
    act(() => root.unmount());
    container.remove();
    expect(vi.mocked(console.error).mock.calls).toEqual([]);
  },
);
