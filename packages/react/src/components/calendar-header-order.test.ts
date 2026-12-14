// @vitest-environment happy-dom
// The calendar's header draws the month and year toggles at its left, and
// previous and next at its right. Tab and screen readers follow the DOM, so
// the DOM must read the toggles first, then previous and next, then the grid
// (#301). react-day-picker rendered its navigation before the caption. happy-dom
// has no Tab navigation, so these tests check the DOM order, which decides
// where Tab goes: no button in the calendar sets a positive `tabindex`.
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

// Mounts `element` in a container on the page, as an app would, and returns
// the container. The dialogs and popovers portal into `<body>`, outside it.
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

// Presses the button, as a click does
const press = (button: Element) =>
  act(async () => (button as HTMLButtonElement).click());

// Opens the calendar behind the picker's trigger number `index`, counted in
// the order the picker renders them, and returns the calendar's root. Only
// one dialog or popover is open at a time, and the calendar's root is the
// element in it that carries `lang`.
async function open(page: HTMLElement, index: number) {
  await press(page.querySelectorAll("button")[index]!);
  const [calendar, ...others] = document.querySelectorAll(
    '[role="dialog"] [lang]',
  );
  expect(others).toEqual([]);
  expect(calendar).toBeDefined();
  return calendar as HTMLElement;
}

// Presses the caption's month or year toggle in the calendar `root`, and
// returns the root
async function toggle(root: HTMLElement, view: "month" | "year") {
  const [month, year, ...others] = root.querySelectorAll(
    '[role="status"] button',
  );
  expect(others).toEqual([]);
  await press(view === "month" ? month! : year!);
  return root;
}

// The header's controls in the order Tab reaches them, which is DOM order:
// the enabled buttons in the tab order, outside the grid
const headerTabOrder = (root: HTMLElement) =>
  [...root.querySelectorAll("button")]
    .filter(
      (button) =>
        !button.disabled &&
        button.tabIndex >= 0 &&
        !button.closest('[role="grid"]'),
    )
    .map((button) => computeAccessibleName(button));

// The caption, the navigation landmark and the grid, in DOM order
const regions = (root: HTMLElement) =>
  [
    ...root.querySelectorAll(
      '[role="status"], nav, [role="navigation"], [role="grid"]',
    ),
  ].map((element) =>
    element.tagName === "NAV" ? "navigation" : element.getAttribute("role"),
  );

// The number of the trigger that opens each calendar, in the order the
// pickers render them: DatePicker its dialog's trigger, then its popover's;
// DateRangePicker its dialogs' From and To triggers, then its popovers'
const triggers = {
  DatePicker: { dialog: 0, popover: 1 },
  From: { dialog: 0, popover: 2 },
  To: { dialog: 1, popover: 3 },
} as const;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 2, 12));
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

// A DatePicker on 14 October 2026, and a DateRangePicker on 7 to 14 October
// 2026, so every calendar shows October with previous and next enabled
const datePicker = (locale: "en" | "ms") =>
  createElement(DatePicker, { value: new Date(2026, 9, 14), locale });
const dateRangePicker = (locale: "en" | "ms") =>
  createElement(DateRangePicker, {
    value: { from: new Date(2026, 9, 7), to: new Date(2026, 9, 14) },
    locale,
  });

// Every calendar the pickers open, with its picker and trigger
const calendars = [
  ["DatePicker's popover", datePicker, triggers.DatePicker.popover],
  ["DatePicker's dialog", datePicker, triggers.DatePicker.dialog],
  ["DateRangePicker's From popover", dateRangePicker, triggers.From.popover],
  ["DateRangePicker's From dialog", dateRangePicker, triggers.From.dialog],
  ["DateRangePicker's To popover", dateRangePicker, triggers.To.popover],
  ["DateRangePicker's To dialog", dateRangePicker, triggers.To.dialog],
] as const;

// The month toggle's name, and the day view's previous and next, by locale.
// The month view's previous and next are named in English in both.
const names = {
  en: {
    month: "October",
    previous: "Go to the Previous Month",
    next: "Go to the Next Month",
  },
  ms: {
    month: "Oktober",
    previous: "Pergi ke bulan sebelumnya",
    next: "Pergi ke bulan seterusnya",
  },
} as const;

describe.each(calendars)("%s", (_, picker, trigger) => {
  describe.each(["en", "ms"] as const)('under `locale="%s"`', (locale) => {
    const calendar = async () => open(await mount(picker(locale)), trigger);
    const { month, previous, next } = names[locale];

    test("puts the day view's month and year before previous and next", async () => {
      const root = await calendar();
      expect(headerTabOrder(root)).toEqual([month, "2026", previous, next]);
      expect(regions(root)).toEqual(["status", "navigation", "grid"]);
    });

    test("puts the month view's month and year before previous and next", async () => {
      const root = await toggle(await calendar(), "month");
      expect(headerTabOrder(root)).toEqual([
        month,
        "2026",
        "Go to the Previous Year",
        "Go to the Next Year",
      ]);
      expect(regions(root)).toEqual(["status", "navigation", "grid"]);
    });

    test("puts the year view's month and year before its grid", async () => {
      const root = await toggle(await calendar(), "year");
      expect(headerTabOrder(root)).toEqual([month, "2026"]);
      expect(regions(root)).toEqual(["status", "grid"]);
    });
  });
});
