// @vitest-environment happy-dom
// A day pick closes the calendar it was made in, and focus goes back to that
// calendar's trigger, whose name then holds the new date (#299), as the
// APG's date picker dialog does and as a single Select closes on a pick. The
// popover or dialog stayed open with focus on the day, and Escape was the
// keyboard's only way out. A re-pick of the value's own day closes it too.
// Everything that doesn't pick a day leaves it open: month and year picks,
// previous and next, and a press on a disabled day.
//
// happy-dom has no Tab navigation, and `.click()` sends no pointer events,
// so these tests don't cover the keys, a press on another trigger or a click
// outside: check those by hand in a browser. Only `Date` is faked, so Radix's timers, which return focus to
// the trigger, run.
import {
  act,
  createElement,
  type ComponentProps,
  type ReactElement,
} from "react";
import { createRoot } from "react-dom/client";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { DatePicker } from "./date-picker";
import { DateRangePicker, type DateRange } from "./daterange-picker";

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

// Presses the button, as a click does, then lets Radix's timers run: a
// closing popover or dialog returns focus to its trigger in one
const press = async (button: Element) => {
  await act(async () => (button as HTMLButtonElement).click());
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
};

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
  await act(async () => button.focus());
  await press(button);
  return openCalendar();
}

// The button of the day `isoDate` in the shown month, not an outside day
function day(root: HTMLElement, isoDate: string) {
  const button = root.querySelector(
    `[data-day="${isoDate}"]:not([data-outside]) > button`,
  );
  expect(button).not.toBeNull();
  return button!;
}

// The caption's month or year toggle in the calendar `root`
function captionToggle(root: HTMLElement, view: "month" | "year") {
  const [month, year, ...others] = root.querySelectorAll(
    '[role="status"] button',
  );
  expect(others).toEqual([]);
  return (view === "month" ? month : year)!;
}

// The one button in the open month or year view's grid that reads `text`
function cell(root: HTMLElement, text: string) {
  const [button, ...others] = [
    ...root.querySelectorAll('[role="grid"] button'),
  ].filter((button) => button.textContent === text);
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
}

// Whether a popover or dialog is open, where focus is, and the name of the
// trigger `index`
function state(page: HTMLElement, index: number) {
  const button = trigger(page, index);
  return {
    open: document.querySelector('[role="dialog"]') !== null,
    focusOnTrigger: document.activeElement === button,
    name: computeAccessibleName(button),
  };
}

// The picker's state after a pick closed the calendar, with focus back on
// its trigger, whose name is now `name`
const closed = (name: string) => ({ open: false, focusOnTrigger: true, name });

// Each date passed to `onValueChange`, as a local ISO date. The calls are
// recorded as they come, since a Date may change after it is passed (#180).
const isoDate = (date: Date | undefined) =>
  date &&
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function recordDates() {
  const calls: (string | undefined)[] = [];
  return { calls, onValueChange: (date: Date) => calls.push(isoDate(date)) };
}

function recordRanges() {
  const calls: { from?: string; to?: string }[] = [];
  return {
    calls,
    onValueChange: (range: DateRange) =>
      calls.push({ from: isoDate(range.from), to: isoDate(range.to) }),
  };
}

beforeEach(() => {
  // Today is 15 May 2026
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 4, 15, 12));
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
])("DatePicker's %s", (_, index) => {
  const may15 = new Date(2026, 4, 15);

  test.each([
    ["with 15 May 2026", may15],
    ["empty", undefined],
  ])(
    "%s: a pick of 20 May closes it, with focus on the trigger",
    async (_, defaultValue) => {
      const { calls, onValueChange } = recordDates();
      const page = await mount(
        createElement(DatePicker, {
          "aria-label": "Date",
          defaultValue,
          onValueChange,
        }),
      );
      const root = await open(page, index);
      await press(day(root, "2026-05-20"));
      expect(state(page, index)).toEqual(closed("Date 20 May 2026"));
      expect(calls).toEqual(["2026-05-20"]);
    },
  );

  test("a re-pick of the value's own day, 15 May, closes it too", async () => {
    const { calls, onValueChange } = recordDates();
    const page = await mount(
      createElement(DatePicker, {
        "aria-label": "Date",
        defaultValue: may15,
        onValueChange,
      }),
    );
    const root = await open(page, index);
    await press(day(root, "2026-05-15"));
    expect(state(page, index)).toEqual(closed("Date 15 May 2026"));
    expect(calls).toEqual(["2026-05-15"]);
  });

  test("a month pick, Jun, leaves it open, and sets 15 June", async () => {
    const { calls, onValueChange } = recordDates();
    const page = await mount(
      createElement(DatePicker, { defaultValue: may15, onValueChange }),
    );
    const root = await open(page, index);
    await press(captionToggle(root, "month"));
    await press(cell(root, "Jun"));
    expect(state(page, index).open).toBe(true);
    expect(calls).toEqual(["2026-06-15"]);
  });

  test("a year pick, 2027, leaves it open, and sets 15 May 2027", async () => {
    const { calls, onValueChange } = recordDates();
    const page = await mount(
      createElement(DatePicker, { defaultValue: may15, onValueChange }),
    );
    const root = await open(page, index);
    await press(captionToggle(root, "year"));
    await press(cell(root, "2027"));
    expect(state(page, index).open).toBe(true);
    expect(calls).toEqual(["2027-05-15"]);
  });

  test("previous leaves it open, and sets nothing", async () => {
    const { calls, onValueChange } = recordDates();
    const page = await mount(
      createElement(DatePicker, { defaultValue: may15, onValueChange }),
    );
    const root = await open(page, index);
    await press(root.querySelector('[aria-label="Go to the Previous Month"]')!);
    expect(state(page, index).open).toBe(true);
    expect(calls).toEqual([]);
  });

  test("a press on a disabled day, 25 May, leaves it open, and sets nothing", async () => {
    const { calls, onValueChange } = recordDates();
    const page = await mount(
      createElement(DatePicker, {
        defaultValue: may15,
        disabled: new Date(2026, 4, 25),
        onValueChange,
      }),
    );
    const root = await open(page, index);
    await press(day(root, "2026-05-25"));
    expect(state(page, index).open).toBe(true);
    expect(calls).toEqual([]);
  });

  test("an author's own `onDayClick` still runs, and a pick still closes it", async () => {
    const onDayClick = vi.fn();
    const page = await mount(
      createElement(DatePicker, {
        "aria-label": "Date",
        defaultValue: may15,
        // Not in DatePicker's props, but its leftover props reach Calendar
        onDayClick,
      } as ComponentProps<typeof DatePicker>),
    );
    const root = await open(page, index);
    await press(day(root, "2026-05-20"));
    expect(state(page, index)).toEqual(closed("Date 20 May 2026"));
    expect(onDayClick).toHaveBeenCalledOnce();
    expect(isoDate(onDayClick.mock.calls[0]![0])).toBe("2026-05-20");
  });
});

// DateRangePicker's triggers: the From and To dialogs', then the From and
// To popovers'
describe.each([
  ["popovers", 2, 3],
  ["mobile dialogs", 0, 1],
])("DateRangePicker's %s, with 12 to 28 May 2026 picked", (_, from, to) => {
  const may12to28 = { from: new Date(2026, 4, 12), to: new Date(2026, 4, 28) };

  test("a From pick of 10 May closes From, then a To pick of 30 May closes To", async () => {
    const { calls, onValueChange } = recordRanges();
    const page = await mount(
      createElement(DateRangePicker, {
        "aria-label": "Travel",
        defaultValue: may12to28,
        onValueChange,
      }),
    );
    await press(day(await open(page, from), "2026-05-10"));
    expect(state(page, from)).toEqual(closed("Travel From: 10 May 2026"));
    expect(calls).toEqual([{ from: "2026-05-10", to: "2026-05-28" }]);

    await press(day(await open(page, to), "2026-05-30"));
    expect(state(page, to)).toEqual(closed("Travel To: 30 May 2026"));
    expect(calls).toEqual([
      { from: "2026-05-10", to: "2026-05-28" },
      { from: "2026-05-10", to: "2026-05-30" },
    ]);
  });

  test("a re-pick of To's own day, 28 May, closes To, and keeps the range", async () => {
    const { calls, onValueChange } = recordRanges();
    const page = await mount(
      createElement(DateRangePicker, {
        "aria-label": "Travel",
        defaultValue: may12to28,
        onValueChange,
      }),
    );
    await press(day(await open(page, to), "2026-05-28"));
    expect(state(page, to)).toEqual(closed("Travel To: 28 May 2026"));
    expect(calls).toEqual([{ from: "2026-05-12", to: "2026-05-28" }]);
  });

  test("a month pick, Jun, in the To calendar leaves it open", async () => {
    const { calls, onValueChange } = recordRanges();
    const page = await mount(
      createElement(DateRangePicker, {
        defaultValue: may12to28,
        onValueChange,
      }),
    );
    const root = await open(page, to);
    await press(captionToggle(root, "month"));
    await press(cell(root, "Jun"));
    expect(state(page, to).open).toBe(true);
    expect(calls).toEqual([{ from: "2026-05-12", to: "2026-06-28" }]);
  });

  test("a press on a disabled day, 5 May, before From's, leaves To open", async () => {
    const { calls, onValueChange } = recordRanges();
    const page = await mount(
      createElement(DateRangePicker, {
        defaultValue: may12to28,
        onValueChange,
      }),
    );
    const root = await open(page, to);
    await press(day(root, "2026-05-05"));
    expect(state(page, to).open).toBe(true);
    expect(calls).toEqual([]);
  });

  test("an author's own `onDayClick` still runs, and a pick still closes it", async () => {
    const onDayClick = vi.fn();
    const page = await mount(
      createElement(DateRangePicker, {
        "aria-label": "Travel",
        defaultValue: may12to28,
        onDayClick,
      } as ComponentProps<typeof DateRangePicker>),
    );
    await press(day(await open(page, from), "2026-05-10"));
    expect(state(page, from)).toEqual(closed("Travel From: 10 May 2026"));
    expect(onDayClick).toHaveBeenCalledOnce();
  });
});
