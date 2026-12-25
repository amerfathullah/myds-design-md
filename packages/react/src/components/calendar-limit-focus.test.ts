// @vitest-environment happy-dom
// The Calendar's previous and next buttons at `minYear` and `maxYear` (#469).
// The press that reaches the limit would disable the button that has focus,
// and native `disabled` drops focus to `<body>`. So the button keeps focus:
// it's `aria-disabled` and does nothing until focus moves on, and then
// `disabled`, as a button that reaches its limit without focus is at once.
// happy-dom doesn't drop focus from a disabled button, so these tests read
// the button's state. pressed-control-focus.test.mjs in the style package
// checks the focus itself, and the look, in Chromium.
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, describe, expect, test, vi } from "vitest";

import { Calendar } from "./calendar";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  while (unmounts.length) await unmounts.pop()!();
});

// Mounts a Calendar that shows `month` and allows 2024 to 2026, in a form.
// Returns its page.
async function mount(month: Date) {
  const page = document.body.appendChild(document.createElement("form"));
  const root = createRoot(page);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    page.remove();
  });
  await act(async () =>
    root.render(
      createElement(Calendar, {
        mode: "single",
        month,
        minYear: 2024,
        maxYear: 2026,
      }),
    ),
  );
  return page;
}

const named = (page: HTMLElement, name: string) => {
  const [button, ...others] = [...page.querySelectorAll("button")].filter(
    (button) => computeAccessibleName(button) === name,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
};

const focus = (button: HTMLElement) => act(async () => button.focus());
const click = (button: HTMLElement) => act(async () => button.click());

// Focuses the button and presses it, as Enter or a click on it does
async function press(button: HTMLElement) {
  await focus(button);
  await click(button);
}

// The caption's month and year toggles
const toggles = (page: HTMLElement) =>
  [...page.querySelectorAll('[role="status"] button')] as HTMLButtonElement[];
const caption = (page: HTMLElement) =>
  toggles(page)
    .map((toggle) => toggle.textContent)
    .join(" ");

// The button's `disabled` property and `aria-disabled` attribute
const state = (button: HTMLButtonElement) => [
  button.disabled,
  button.getAttribute("aria-disabled"),
];
const ENABLED = [false, null];
const KEPT = [false, "true"];
const DISABLED = [true, null];

describe.each([
  {
    view: "day",
    name: "Go to the Next Month",
    from: new Date(2026, 10, 5),
    end: "December 2026",
    opposite: "Go to the Previous Month",
    before: "November 2026",
  },
  {
    view: "day",
    name: "Go to the Previous Month",
    from: new Date(2024, 1, 5),
    end: "January 2024",
    opposite: "Go to the Next Month",
    before: "February 2024",
  },
  {
    view: "month",
    name: "Go to the Next Year",
    from: new Date(2025, 5, 5),
    end: "June 2026",
    opposite: "Go to the Previous Year",
    before: "June 2025",
  },
  {
    view: "month",
    name: "Go to the Previous Year",
    from: new Date(2025, 5, 5),
    end: "June 2024",
    opposite: "Go to the Next Year",
    before: "June 2025",
  },
])("$name in the $view view", ({ view, name, from, end, opposite, before }) => {
  const open = async (month = from) => {
    const page = await mount(month);
    if (view === "month") await press(toggles(page)[0]!);
    return page;
  };

  test("keeps focus at its limit, as aria-disabled", async () => {
    const page = await open();
    const button = named(page, name);
    expect(state(button)).toEqual(ENABLED);
    await press(button);
    expect(caption(page)).toBe(end);
    expect(state(button)).toEqual(KEPT);
    expect(document.activeElement).toBe(button);
    expect(named(page, name)).toBe(button);
  });

  test("changes nothing on more presses there, and submits no form", async () => {
    const page = await open();
    const submit = vi.fn((event: Event) => event.preventDefault());
    page.addEventListener("submit", submit);
    const button = named(page, name);
    await press(button);
    await click(button);
    await click(button);
    expect(caption(page)).toBe(end);
    expect(state(button)).toEqual(KEPT);
    expect(submit).not.toHaveBeenCalled();
  });

  test("is natively disabled once focus moves on, and enabled again after a step back", async () => {
    const page = await open();
    const button = named(page, name);
    await press(button);
    await focus(named(page, opposite));
    expect(state(button)).toEqual(DISABLED);
    await click(named(page, opposite));
    expect(caption(page)).toBe(before);
    expect(state(button)).toEqual(ENABLED);
    await press(button);
    expect(state(button)).toEqual(KEPT);
  });

  test("keeps focus while the window has lost it", async () => {
    const page = await open();
    const button = named(page, name);
    await press(button);
    // The element gets a `blur`, and stays the active one
    await act(async () => {
      button.dispatchEvent(new FocusEvent("blur"));
      button.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    });
    expect(document.activeElement).toBe(button);
    expect(state(button)).toEqual(KEPT);
  });

  test("is natively disabled at once when it reaches its limit without focus", async () => {
    const page = await open();
    const button = named(page, name);
    await click(button);
    expect(document.activeElement).not.toBe(button);
    expect(caption(page)).toBe(end);
    expect(state(button)).toEqual(DISABLED);
  });
});

test("in a Calendar that opens at a limit, only the button past it is disabled", async () => {
  const page = await mount(new Date(2026, 11, 5));
  expect(state(named(page, "Go to the Next Month"))).toEqual(DISABLED);
  expect(state(named(page, "Go to the Previous Month"))).toEqual(ENABLED);
});

test("the month view's previous and next at a one-year range are both natively disabled", async () => {
  const page = document.body.appendChild(document.createElement("div"));
  const root = createRoot(page);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    page.remove();
  });
  await act(async () =>
    root.render(
      createElement(Calendar, {
        month: new Date(2024, 5, 5),
        minYear: 2024,
        maxYear: 2024,
        nextYearLabel: "Tahun seterusnya",
        previousYearLabel: "Tahun sebelumnya",
      }),
    ),
  );
  await press(toggles(page)[0]!);
  expect(state(named(page, "Tahun seterusnya"))).toEqual(DISABLED);
  expect(state(named(page, "Tahun sebelumnya"))).toEqual(DISABLED);
});
