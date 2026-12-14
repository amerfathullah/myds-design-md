// @vitest-environment happy-dom
// A picker's calendar opens with focus on the day of the picker's value, or
// today in an empty picker, as the APG's date picker dialog does (#291).
// Before, Radix focused the first tabbable element in the popover or dialog,
// which was "Go to the Previous Month", four Tabs from the grid. The day that takes focus is
// the grid's only tab stop, so Tab and Shift+Tab leave it as they leave any
// day. happy-dom has no Tab navigation, so these tests check the tab stop,
// which decides where Tab goes.
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { DatePicker } from "./date-picker";
import { DateRangePicker } from "./daterange-picker";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would. The dialogs
// and popovers portal into `<body>`, outside it.
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(element));
  return container;
}

// Focuses the element, as Tab does
const focus = (element: Element) =>
  act(async () => (element as HTMLElement).focus());

// Fires a `type` event for `key` on the element that has focus
const keyEvent = (type: "keydown" | "keyup", key: string) =>
  act(async () =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent(type, { key, bubbles: true }),
    ),
  );

// The picker's trigger number `index`, counted in the order the picker
// renders them
const trigger = (page: HTMLElement, index: number) =>
  page.querySelectorAll("button")[index]!;

// The calendar's root, the element that carries `lang` in the one dialog or
// popover open
function openCalendar() {
  const [calendar, ...others] = document.querySelectorAll(
    '[role="dialog"] [lang]',
  );
  expect(others).toEqual([]);
  expect(calendar).toBeDefined();
  return calendar as HTMLElement;
}

// Opens the calendar behind trigger number `index` with a click, after Tab
// to the trigger, and returns the calendar's root
async function open(page: HTMLElement, index: number) {
  const button = trigger(page, index);
  await focus(button);
  await act(async () => button.click());
  return openCalendar();
}

// Opens the calendar behind trigger number `index` with `key`, as a browser
// does: the key goes down on the trigger, which activates it, and comes up
// wherever focus is then. happy-dom doesn't turn keys into clicks.
async function openWithKey(page: HTMLElement, index: number, key: string) {
  const button = trigger(page, index);
  await focus(button);
  await keyEvent("keydown", key);
  await act(async () => button.click());
  await keyEvent("keyup", key);
  return openCalendar();
}

// The day that has focus, and every day in the tab order, by ISO date
function focusAndTabStops(root: HTMLElement) {
  const isoDate = (element: Element | null) =>
    element?.closest("[data-day]")?.getAttribute("data-day");
  return {
    focused: isoDate(document.activeElement),
    tabStops: [...root.querySelectorAll('[data-day] button[tabindex="0"]')].map(
      isoDate,
    ),
  };
}

// The focused day `isoDate`, as the grid's only tab stop
const onlyTabStop = (isoDate: string) => ({
  focused: isoDate,
  tabStops: [isoDate],
});

beforeEach(() => {
  // Today is 11 November 2026
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 11, 12));
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// No test logs an error or a warning, and nothing is left on the page
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  const logged = [
    ...vi.mocked(console.error).mock.calls,
    ...vi.mocked(console.warn).mock.calls,
  ];
  vi.restoreAllMocks();
  vi.useRealTimers();
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

const may12to28 = { from: new Date(2026, 4, 12), to: new Date(2026, 4, 28) };

// DatePicker's dialog's trigger comes first, then its popover's
describe.each([
  ["popover", 1],
  ["mobile dialog", 0],
])("DatePicker's %s opens with focus on", (_, index) => {
  test("the value's day, 15 May", async () => {
    const page = await mount(
      createElement(DatePicker, { defaultValue: new Date(2026, 4, 15) }),
    );
    const root = await open(page, index);
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-15"));
  });

  test("today, 11 November, when it's empty", async () => {
    const page = await mount(createElement(DatePicker));
    const root = await open(page, index);
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-11-11"));
  });

  test("the first enabled day, 1 May, when the value's day 15 May is disabled", async () => {
    const page = await mount(
      createElement(DatePicker, {
        defaultValue: new Date(2026, 4, 15),
        disabled: new Date(2026, 4, 15),
      }),
    );
    const root = await open(page, index);
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-01"));
  });

  // Radix's default: the first tabbable element, which is the caption's month
  // toggle, before previous and next as on screen (#301)
  test("the month toggle, May, when no day of the month is enabled", async () => {
    const page = await mount(
      createElement(DatePicker, {
        defaultValue: new Date(2026, 4, 15),
        disabled: { from: new Date(2026, 3, 26), to: new Date(2026, 5, 6) },
      }),
    );
    const root = await open(page, index);
    const [monthToggle] = root.querySelectorAll('[role="status"] button');
    expect(document.activeElement).toBe(monthToggle);
    expect(computeAccessibleName(monthToggle!)).toBe("May");
    expect(
      root.querySelectorAll('[data-day] button[tabindex="0"]'),
    ).toHaveLength(0);
  });
});

// DateRangePicker's triggers: the From and To dialogs', then the From and
// To popovers'
describe.each([
  ["popover", 2, 3],
  ["mobile dialog", 0, 1],
])("DateRangePicker's %s, with 12 to 28 May 2026 picked", (_, from, to) => {
  test("From opens with focus on 12 May", async () => {
    const page = await mount(
      createElement(DateRangePicker, { defaultValue: may12to28 }),
    );
    const root = await open(page, from);
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-12"));
  });

  test("To opens with focus on 28 May, not on the range's first day", async () => {
    const page = await mount(
      createElement(DateRangePicker, { defaultValue: may12to28 }),
    );
    const root = await open(page, to);
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-28"));
  });

  test("To, then ArrowRight, moves focus and the tab stop to 29 May", async () => {
    const page = await mount(
      createElement(DateRangePicker, { defaultValue: may12to28 }),
    );
    const root = await open(page, to);
    await keyEvent("keydown", "ArrowRight");
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-29"));
  });
});

// The key that opens a calendar comes up on the day that took focus. It
// doesn't pick that day: the next Enter or Space does.
describe.each([["Enter"], [" "]])("%j on a trigger", (key) => {
  test.each([
    ["popover", 1],
    ["mobile dialog", 0],
  ])("opens DatePicker's %s on 15 May without picking it", async (_, index) => {
    const onValueChange = vi.fn();
    const page = await mount(
      createElement(DatePicker, {
        defaultValue: new Date(2026, 4, 15),
        onValueChange,
      }),
    );
    const root = await openWithKey(page, index, key);
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-15"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test.each([
    ["popover", 3],
    ["mobile dialog", 1],
  ])(
    "opens DateRangePicker's To %s on 28 May without picking it",
    async (_, index) => {
      const onValueChange = vi.fn();
      const page = await mount(
        createElement(DateRangePicker, {
          defaultValue: may12to28,
          onValueChange,
        }),
      );
      const root = await openWithKey(page, index, key);
      expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-28"));
      expect(onValueChange).not.toHaveBeenCalled();
    },
  );
});
