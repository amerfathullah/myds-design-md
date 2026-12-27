// @vitest-environment happy-dom
// The day grid's one tab stop is the day that has focus, however focus got
// there (#290). react-day-picker makes the day that last lost focus the tab
// stop, and two moves leave the focused day out of the tab order:
// - a key that moves focus into another month removes the focused day's
//   button, whose blur React never sees, so the tab stop falls back to the
//   first selected day shown, else today, else the month's first day;
// - a click on a day after another day had focus stores the old day's blur.
// From a day at `tabindex="-1"`, Tab closed the popover and dropped focus to
// `<body>`, and Shift+Tab stopped on a second day. happy-dom has no Tab
// navigation, so these tests check the tab stop, which decides where Tab goes.
import { act, createElement, useState, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Calendar } from "./calendar";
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

// Presses `key` on the element that has focus
const keyDown = (key: string, init: KeyboardEventInit = {}) =>
  act(async () =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, ...init }),
    ),
  );

// Opens the calendar behind the picker's trigger number `index`, counted in
// the order the picker renders them, and returns the calendar's root, the
// element that carries `lang` in the one dialog or popover open
async function open(page: HTMLElement, index: number) {
  const trigger = page.querySelectorAll("button")[index]!;
  await focus(trigger);
  await act(async () => trigger.click());
  const [calendar, ...others] = document.querySelectorAll(
    '[role="dialog"] [lang]',
  );
  expect(others).toEqual([]);
  expect(calendar).toBeDefined();
  return calendar as HTMLElement;
}

// The day button for `isoDate`
function day(root: HTMLElement, isoDate: string) {
  const button = root.querySelector<HTMLButtonElement>(
    `[data-day="${isoDate}"] button`,
  );
  expect(button).not.toBeNull();
  return button!;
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

// DatePicker's dialog's trigger comes first, then its popover's
describe.each([
  ["popover", 1],
  ["mobile dialog", 0],
])("DatePicker's %s, with 15 May 2026 picked", (_, trigger) => {
  async function openPicker() {
    const page = await mount(
      createElement(DatePicker, { defaultValue: new Date(2026, 4, 15) }),
    );
    return open(page, trigger);
  }

  test("ArrowDown from 29 May makes 5 June the tab stop", async () => {
    const root = await openPicker();
    await focus(day(root, "2026-05-29"));
    await keyDown("ArrowDown");
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-06-05"));
  });

  test("PageDown from 15 May makes 15 June the tab stop, and Shift+PageUp 15 June 2025", async () => {
    const root = await openPicker();
    await focus(day(root, "2026-05-15"));
    await keyDown("PageDown");
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-06-15"));
    await keyDown("PageUp", { shiftKey: true });
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2025-06-15"));
  });

  test("Home from Friday 1 May makes Sunday 26 April the tab stop", async () => {
    const root = await openPicker();
    await focus(day(root, "2026-05-01"));
    await keyDown("Home");
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-04-26"));
  });

  test("ArrowRight from 15 May, within the month, makes 16 May the tab stop", async () => {
    const root = await openPicker();
    await focus(day(root, "2026-05-15"));
    await keyDown("ArrowRight");
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-16"));
  });

  // The pick closes the calendar (#299), so the click's own move of the tab
  // stop is checked on an inline Calendar, below
  test("a click on 20 May, after 15 May had focus, picks it, and the calendar reopens with 20 May the tab stop", async () => {
    const page = await mount(
      createElement(DatePicker, { defaultValue: new Date(2026, 4, 15) }),
    );
    let root = await open(page, trigger);
    await focus(day(root, "2026-05-15"));
    const may20 = day(root, "2026-05-20");
    await focus(may20);
    await act(async () => may20.click());
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    // Radix returns focus to the trigger on a timer. Reopened before it runs,
    // the calendar would lose focus to the trigger.
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(document.activeElement).toBe(
      page.querySelectorAll("button")[trigger],
    );

    root = await open(page, trigger);
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-20"));
    expect(
      root
        .querySelector('[data-day="2026-05-20"]')!
        .hasAttribute("data-selected"),
    ).toBe(true);
  });
});

// An inline Calendar stays on the page after a pick, as the pickers'
// calendars did before a pick closed them (#299)
describe("an inline Calendar, with 15 May 2026 picked", () => {
  // Holds the picked day, as DatePicker does
  function Picker() {
    const [selected, setSelected] = useState<Date>(new Date(2026, 4, 15));
    return createElement(Calendar, {
      mode: "single",
      required: true,
      month: new Date(2026, 4, 1),
      selected,
      onSelect: setSelected,
    });
  }

  test("a click on 20 May, after 15 May had focus, picks it and makes it the tab stop", async () => {
    const container = await mount(createElement(Picker));
    const root = container.querySelector<HTMLElement>("[lang]")!;
    await focus(day(root, "2026-05-15"));
    const may20 = day(root, "2026-05-20");
    await focus(may20);
    await act(async () => may20.click());
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-05-20"));
    expect(
      root
        .querySelector('[data-day="2026-05-20"]')!
        .hasAttribute("data-selected"),
    ).toBe(true);
  });
});

// DateRangePicker's To popover's trigger is its fourth, after the From and
// To dialogs' and the From popover's. Its To calendar disables every day
// before the range's start.
describe("DateRangePicker's To popover, with 12 to 28 May 2026 picked", () => {
  test("ArrowDown from 26 May makes 2 June the tab stop", async () => {
    const page = await mount(
      createElement(DateRangePicker, {
        defaultValue: {
          from: new Date(2026, 4, 12),
          to: new Date(2026, 4, 28),
        },
      }),
    );
    const root = await open(page, 3);
    await focus(day(root, "2026-05-26"));
    await keyDown("ArrowDown");
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-06-02"));
  });
});

describe("an inline Calendar with a caller's own `modifiers` and `onDayFocus`", () => {
  test("still marks the caller's days, and calls its `onDayFocus` on every move", async () => {
    const onDayFocus = vi.fn();
    const container = await mount(
      createElement(Calendar, {
        mode: "single",
        month: new Date(2026, 4, 1),
        modifiers: { booked: new Date(2026, 4, 20) },
        modifiersClassNames: { booked: "booked" },
        onDayFocus,
      }),
    );
    const root = container.querySelector<HTMLElement>("[lang]")!;
    expect(
      [...root.querySelectorAll("[data-day].booked")].map((cell) =>
        cell.getAttribute("data-day"),
      ),
    ).toEqual(["2026-05-20"]);

    await focus(day(root, "2026-05-29"));
    await keyDown("ArrowDown");
    expect(focusAndTabStops(root)).toEqual(onlyTabStop("2026-06-05"));
    expect(
      onDayFocus.mock.calls.map(([date]) => (date as Date).getDate()),
    ).toEqual([29, 5]);
  });
});
