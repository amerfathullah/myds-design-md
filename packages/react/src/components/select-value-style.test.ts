// @vitest-environment happy-dom
import {
  act,
  createElement,
  createRef,
  type ComponentProps,
  type ReactElement,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, test } from "vitest";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

type SelectProps = ComponentProps<typeof Select>;
type ValueProps = ComponentProps<typeof SelectValue>;

// A Select of two fruits, whose SelectValue takes `value`
const fruits = (props: SelectProps, value: ValueProps) =>
  createElement(
    Select,
    props,
    createElement(
      SelectTrigger,
      null,
      createElement(SelectValue, {
        label: "Fruit",
        placeholder: "Pick one",
        ...value,
      }),
    ),
    createElement(
      SelectContent,
      null,
      createElement(SelectItem, { value: "apple" }, "Apple"),
      createElement(SelectItem, { value: "banana" }, "Banana"),
    ),
  );

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` on the page, as an app would: Radix fills in the picked
// item's text only once mounted. Returns what re-renders it.
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(element));
  return (next: ReactElement) => act(async () => root.render(next));
}

afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
});

const trigger = () => document.querySelector<HTMLElement>('[role="combobox"]')!;

// Opens the list and picks the item labelled `label`
async function pick(label: string) {
  await act(async () => trigger().click());
  const item = [
    ...document.querySelectorAll<HTMLElement>('[role="option"]'),
  ].find((option) => option.textContent === label);
  await act(async () => item!.click());
}

const styled: ValueProps = {
  className: "truncate",
  style: { maxWidth: "80px" },
};

const joined = (value: string | string[]) => [value].flat().join(" + ");

describe("a `className` and `style` on SelectValue", () => {
  test.each<[string, SelectProps, ValueProps, string]>([
    ["the placeholder", {}, {}, "Pick one"],
    ["the picked value", { defaultValue: "apple" }, {}, "Apple"],
    [
      "what `children` renders",
      { defaultValue: "apple" },
      { children: joined },
      "apple",
    ],
    [
      "what `children` renders in a `multiple` select",
      { multiple: true, defaultValue: ["apple", "banana"] },
      { children: joined },
      "apple + banana",
    ],
  ])("style %s alone", async (_, props, value, text) => {
    await mount(fruits(props, { ...value, ...styled }));

    const all = trigger().querySelectorAll<HTMLElement>(".truncate");
    expect(all).toHaveLength(1);
    // Not the label, nor the icon
    expect(all[0]!.textContent).toBe(text);
    expect(all[0]!.querySelector("svg")).toBeNull();
    expect(all[0]!.style.maxWidth).toBe("80px");
  });

  test.each<[string, SelectProps, ValueProps]>([
    ["left out", {}, {}],
    ["`undefined`", {}, { className: undefined, style: undefined }],
    ["an empty `className`", {}, { className: "" }],
    ["set on a counter alone", { multiple: true }, styled],
  ])("add no element when %s", async (_, props, value) => {
    await mount(fruits(props, value));

    // The label and Radix's part, and the counter in a `multiple` select
    const spans = [...trigger().querySelectorAll("span")];
    expect(spans.map((span) => span.textContent)).toEqual(
      props.multiple ? ["Fruit", "", "0"] : ["Fruit", "Pick one"],
    );
    expect(spans.map((span) => span.style.maxWidth).join("")).toBe("");
    expect(trigger().querySelector(".truncate")).toBeNull();
  });

  test("leave the `ref` and other props on Radix's part", async () => {
    const ref = createRef<HTMLSpanElement>();
    const value = { ...styled, ref, "data-testid": "value" };
    await mount(fruits({ defaultValue: "apple" }, value));

    expect(ref.current!.dataset.testid).toBe("value");
    expect(ref.current!.style.pointerEvents).toBe("none");
    expect(ref.current!.textContent).toBe("Apple");
    expect(trigger().querySelectorAll("[data-testid]")).toHaveLength(1);
  });

  test("keep showing each pick", async () => {
    await mount(fruits({ defaultValue: "apple" }, styled));

    await pick("Banana");

    expect(trigger().querySelector(".truncate")!.textContent).toBe("Banana");
  });

  test("keep the picked value as they come and go", async () => {
    const rerender = await mount(fruits({}, {}));
    await pick("Banana");

    await rerender(fruits({}, styled));
    expect(trigger().querySelector(".truncate")!.textContent).toBe("Banana");

    await rerender(fruits({}, {}));
    expect(trigger().querySelector(".truncate")).toBeNull();
    expect(trigger().textContent).toBe("FruitBanana");
  });
});
