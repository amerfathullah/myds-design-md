// @vitest-environment happy-dom
// How DatePicker's and DateRangePicker's month and year views read `disabled`
// (#293). They read it as the day grid does: a month or year cell is enabled
// exactly when its month or year has a day the day grid enables. A pick
// stores the cell's day (the value's day of the month, cut to the month's
// length) when the day grid enables it, else the nearest day it enables in
// that month, the earlier one on a tie, and for a year cell whose month has
// none, in that year. So no view pick stores a disabled day, or puts `from`
// after `to`. Each day is the Date the day grid itself has for it, so a view
// pick and a day pick of one day store the same Date. Each case runs in the
// Dialog the picker renders below `lg:` and in the Popover from `lg:` up.
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import type { DateRange, Matcher } from "react-day-picker";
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

// Today: 15 May 2026, 12:00. The tables below are built before any test
// fakes the clock, so they use this, not `new Date()`.
const today = new Date(2026, 4, 15, 12);

// The errors React reports from an event handler, which reach `window`
let errors: unknown[] = [];
const recordError = (event: ErrorEvent) => {
  event.preventDefault();
  errors.push(event.error);
};

beforeEach(() => {
  // A test that relies on another day sets its own
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(today);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  errors = [];
  window.addEventListener("error", recordError);
});

// No test throws, logs an error or a warning, or leaves anything on the page
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  window.removeEventListener("error", recordError);
  const logged = [
    ...vi.mocked(console.error).mock.calls,
    ...vi.mocked(console.warn).mock.calls,
  ];
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  expect(errors).toEqual([]);
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

// Presses the button, as a click does
const press = (button: Element) =>
  act(async () => (button as HTMLButtonElement).click());

// The index of each trigger, in the order the pickers render them: the
// Dialog's, then the Popover's. DatePicker renders one in each, and
// DateRangePicker a From and a To trigger in each.
const contexts = {
  dialog: { single: 0, from: 0, to: 1 },
  popover: { single: 1, from: 2, to: 3 },
} as const;
type Context = keyof typeof contexts;
type Trigger = keyof (typeof contexts)[Context];

// Presses trigger `trigger` of `context` on `page`, and returns the open
// calendar's root: the element in the one open dialog that carries `lang`
async function open(page: HTMLElement, context: Context, trigger: Trigger) {
  await press(page.querySelectorAll("button")[contexts[context][trigger]]!);
  const [root, ...others] = document.querySelectorAll('[role="dialog"] [lang]');
  expect(others).toEqual([]);
  expect(root).toBeDefined();
  return root as HTMLElement;
}

// Presses the caption's month or year toggle in the calendar `root`
async function toggle(root: HTMLElement, view: "month" | "year") {
  const [month, year, ...others] = root.querySelectorAll(
    '[role="status"] button',
  );
  expect(others).toEqual([]);
  await press(view === "month" ? month! : year!);
}

// The buttons in the open view's grid, in the order they render
const cells = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLButtonElement>('[role="grid"] button'),
];

// The one button in the open view's grid that reads `text`
function cell(root: HTMLElement, text: string) {
  const [button, ...others] = cells(root).filter(
    (button) => button.textContent === text,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
}

// The text of each disabled button in the open view's grid
const disabledCells = (root: HTMLElement) =>
  cells(root)
    .filter((button) => button.disabled)
    .map((button) => button.textContent);

// Opens `view` in the calendar `root`, and picks the cell that reads `text`
async function pickCell(
  root: HTMLElement,
  view: "month" | "year",
  text: string,
) {
  await toggle(root, view);
  await press(cell(root, text));
}

// Picks the day `isoDate` of the shown month in the calendar `root`
async function pickDay(root: HTMLElement, isoDate: string) {
  const [button, ...others] = root.querySelectorAll(
    `[data-day="${isoDate}"]:not([data-outside]) > button`,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  await press(button!);
}

// The text each trigger of `context` shows
const triggerTexts = (page: HTMLElement, context: Context) => {
  const buttons = page.querySelectorAll("button");
  const { from, to } = contexts[context];
  return [buttons[from]!.textContent, buttons[to]!.textContent];
};

type SingleProps = Parameters<typeof DatePicker>[0];
type RangeProps = Parameters<typeof DateRangePicker>[0];

// Mounts a DatePicker with `props` and `onValueChange` mocked, and opens its
// calendar in `context`
async function single(context: Context, props: SingleProps) {
  const onValueChange = vi.fn<(date: Date | undefined) => void>();
  const page = await mount(
    createElement(DatePicker, { ...props, onValueChange }),
  );
  const root = await open(page, context, "single");
  return { root, page, onValueChange };
}

// Mounts a DateRangePicker with `props` and `onValueChange` mocked, and
// opens the calendar behind `end`'s trigger in `context`
async function range(context: Context, end: "from" | "to", props: RangeProps) {
  const onValueChange = vi.fn<(range: DateRange | undefined) => void>();
  const page = await mount(
    createElement(DateRangePicker, { ...props, onValueChange }),
  );
  const root = await open(page, context, end);
  return { root, page, onValueChange };
}

describe.each(["dialog", "popover"] as const)("In the %s", (context) => {
  describe("DatePicker's month and year views", () => {
    test.each([
      [
        "`{ before: today }`, value 10 June 2026, month May stores 15 May",
        { before: today },
        new Date(2026, 5, 10),
        "month",
        "May",
        new Date(2026, 4, 15),
      ],
      [
        "`{ before: today }`, value 10 March 2027, year 2026 stores 15 May 2026",
        { before: today },
        new Date(2027, 2, 10),
        "year",
        "2026",
        new Date(2026, 4, 15),
      ],
      [
        "`{ after: today }`, value 20 April 2026, month May stores 15 May",
        { after: today },
        new Date(2026, 3, 20),
        "month",
        "May",
        new Date(2026, 4, 15),
      ],
      [
        "`{ after: today }`, value 20 August 1990, year 2026 stores 15 May 2026",
        { after: today },
        new Date(1990, 7, 20),
        "year",
        "2026",
        new Date(2026, 4, 15),
      ],
      [
        "30 May to 14 June disabled, value 10 April, month June stores 15 June",
        { from: new Date(2026, 4, 30), to: new Date(2026, 5, 14) },
        new Date(2026, 3, 10),
        "month",
        "Jun",
        new Date(2026, 5, 15),
      ],
      [
        "the open interval `{ before: 20 May, after: 20 Dec }`, value 10 June, month May stores 20 May",
        { before: new Date(2026, 4, 20), after: new Date(2026, 11, 20) },
        new Date(2026, 5, 10),
        "month",
        "May",
        new Date(2026, 4, 20),
      ],
      [
        "`[{ before: 20 May }, { dayOfWeek: [0, 6] }]`, value 15 June, month May stores 20 May",
        [{ before: new Date(2026, 4, 20) }, { dayOfWeek: [0, 6] }],
        new Date(2026, 5, 15),
        "month",
        "May",
        new Date(2026, 4, 20),
      ],
      [
        "weekends, value 15 May, month February stores Monday 16 February",
        { dayOfWeek: [0, 6] },
        new Date(2026, 4, 15),
        "month",
        "Feb",
        new Date(2026, 1, 16),
      ],
      [
        "a `Date[]` of 15 June, value 15 May, month June stores 14 June, the earlier day on a tie",
        [[new Date(2026, 5, 15)]],
        new Date(2026, 4, 15),
        "month",
        "Jun",
        new Date(2026, 5, 14),
      ],
    ] as [string, Matcher | Matcher[], Date, "month" | "year", string, Date][])(
      "With %s",
      async (_, disabled, defaultValue, view, text, stored) => {
        const { root, onValueChange } = await single(context, {
          disabled,
          defaultValue,
        });
        await pickCell(root, view, text);
        expect(onValueChange.mock.calls).toEqual([[stored]]);
      },
    );

    test("With weekends disabled, no month is disabled", async () => {
      const { root } = await single(context, {
        disabled: { dayOfWeek: [0, 6] },
        defaultValue: new Date(2026, 4, 15),
      });
      await toggle(root, "month");
      expect(cells(root)).toHaveLength(12);
      expect(disabledCells(root)).toEqual([]);
    });

    // react-day-picker reads an object with `dayOfWeek` as days of the week,
    // whatever else it holds
    test("With `{ dayOfWeek: [0, 6], after: 21 January 2026 }` on 27 January 2026, no month is disabled, and February stores 27 February", async () => {
      const { root, onValueChange } = await single(context, {
        disabled: { dayOfWeek: [0, 6], after: new Date(2026, 0, 21) },
        defaultValue: new Date(2026, 0, 27),
      });
      await toggle(root, "month");
      expect(disabledCells(root)).toEqual([]);
      await press(cell(root, "Feb"));
      expect(onValueChange.mock.calls).toEqual([[new Date(2026, 1, 27)]]);
    });

    test("With a function that disables every 13th, as in the develop docs, no value and today the 13th, no month or year is disabled", async () => {
      vi.setSystemTime(new Date(2026, 4, 13, 12));
      const { root } = await single(context, {
        disabled: (date: Date) => date.getDate() === 13,
      });
      await toggle(root, "month");
      expect(cells(root)).toHaveLength(12);
      expect(disabledCells(root)).toEqual([]);
      await toggle(root, "year");
      expect(cells(root)).toHaveLength(200);
      expect(disabledCells(root)).toEqual([]);
    });

    test("With 1 to 31 July 2026 disabled, only July is disabled", async () => {
      const { root } = await single(context, {
        disabled: { from: new Date(2026, 6, 1), to: new Date(2026, 6, 31) },
        defaultValue: new Date(2026, 4, 15),
      });
      await toggle(root, "month");
      expect(disabledCells(root)).toEqual(["Jul"]);
    });

    test("With all of 2027 disabled, only 2027 is disabled", async () => {
      const { root } = await single(context, {
        disabled: { from: new Date(2027, 0, 1), to: new Date(2027, 11, 31) },
        defaultValue: new Date(2026, 4, 15),
      });
      await toggle(root, "year");
      expect(disabledCells(root)).toEqual(["2027"]);
    });

    test("With `{ before: today }`, years before 2026 are disabled, and 2026 is not though its January has no enabled day", async () => {
      const { root, onValueChange } = await single(context, {
        disabled: { before: new Date() },
        defaultValue: new Date(2027, 0, 10),
      });
      await toggle(root, "year");
      expect(disabledCells(root)).toEqual(
        Array.from({ length: 126 }, (_, i) => String(1900 + i)),
      );
      // January 2026 has no enabled day; 15 May is the nearest in 2026
      await press(cell(root, "2026"));
      expect(onValueChange.mock.calls).toEqual([[new Date(2026, 4, 15)]]);
    });

    test("With no `disabled`, month June then year 2027 store 15 June 2026, then 15 June 2027", async () => {
      const { root, onValueChange } = await single(context, {
        defaultValue: new Date(2026, 4, 15),
      });
      await pickCell(root, "month", "Jun");
      await pickCell(root, "year", "2027");
      expect(onValueChange.mock.calls).toEqual([
        [new Date(2026, 5, 15)],
        [new Date(2027, 5, 15)],
      ]);
    });
  });

  describe("DateRangePicker's month and year views", () => {
    test.each([
      [
        "20 May to 10 June 2026, To's month May gives 20 to 20 May",
        { from: new Date(2026, 4, 20), to: new Date(2026, 5, 10) },
        "to",
        "month",
        "May",
        { from: new Date(2026, 4, 20), to: new Date(2026, 4, 20) },
      ],
      [
        "14 June to 1 July 2026, From's month July gives 1 to 1 July",
        { from: new Date(2026, 5, 14), to: new Date(2026, 6, 1) },
        "from",
        "month",
        "Jul",
        { from: new Date(2026, 6, 1), to: new Date(2026, 6, 1) },
      ],
      [
        "20 November 2026 to 18 January 2027, To's year 2026 gives 20 to 20 November 2026",
        { from: new Date(2026, 10, 20), to: new Date(2027, 0, 18) },
        "to",
        "year",
        "2026",
        { from: new Date(2026, 10, 20), to: new Date(2026, 10, 20) },
      ],
      [
        "10 June 2025 to 20 April 2026, From's year 2026 gives 20 to 20 April 2026",
        { from: new Date(2025, 5, 10), to: new Date(2026, 3, 20) },
        "from",
        "year",
        "2026",
        { from: new Date(2026, 3, 20), to: new Date(2026, 3, 20) },
      ],
      [
        "only `from`, 20 May 2026, To's month May gives 20 to 20 May",
        { from: new Date(2026, 4, 20), to: undefined },
        "to",
        "month",
        "May",
        { from: new Date(2026, 4, 20), to: new Date(2026, 4, 20) },
      ],
      [
        "12 to 28 May 2026, To's month June gives 12 May to 28 June, as before",
        { from: new Date(2026, 4, 12), to: new Date(2026, 4, 28) },
        "to",
        "month",
        "Jun",
        { from: new Date(2026, 4, 12), to: new Date(2026, 5, 28) },
      ],
    ] as [
      string,
      DateRange,
      "from" | "to",
      "month" | "year",
      string,
      DateRange,
    ][])("With %s", async (_, defaultValue, end, view, text, stored) => {
      const { root, onValueChange } = await range(context, end, {
        defaultValue,
      });
      await pickCell(root, view, text);
      expect(onValueChange.mock.calls).toEqual([[stored]]);
    });

    test("With 20 May to 10 June 2026, To's month May shows 20 May in both triggers", async () => {
      const { root, page } = await range(context, "to", {
        defaultValue: {
          from: new Date(2026, 4, 20),
          to: new Date(2026, 5, 10),
        },
      });
      await pickCell(root, "month", "May");
      expect(triggerTexts(page, context)).toEqual([
        "From:20 May 2026",
        "To:20 May 2026",
      ]);
    });

    test("With weekends disabled on 12 to 15 May 2026, To's month view enables May to December, and August gives 12 May to Friday 14 August", async () => {
      const { root, onValueChange } = await range(context, "to", {
        disabled: { dayOfWeek: [0, 6] },
        defaultValue: {
          from: new Date(2026, 4, 12),
          to: new Date(2026, 4, 15),
        },
      });
      await toggle(root, "month");
      expect(disabledCells(root)).toEqual(["Jan", "Feb", "Mar", "Apr"]);
      await press(cell(root, "Aug"));
      expect(onValueChange.mock.calls).toEqual([
        [{ from: new Date(2026, 4, 12), to: new Date(2026, 7, 14) }],
      ]);
    });

    test("With 10 to 20 June 2026 and `{ before: 15 May 2026 }`, From's month May gives 15 May to 20 June", async () => {
      const { root, onValueChange } = await range(context, "from", {
        disabled: { before: new Date(2026, 4, 15) },
        defaultValue: {
          from: new Date(2026, 5, 10),
          to: new Date(2026, 5, 20),
        },
      });
      await pickCell(root, "month", "May");
      expect(onValueChange.mock.calls).toEqual([
        [{ from: new Date(2026, 4, 15), to: new Date(2026, 5, 20) }],
      ]);
    });
  });

  // America/Santiago moves its clocks forward at midnight, so some days have
  // no 00:00, and a month whose day grid starts on such a day has every day
  // at 01:00
  describe("In America/Santiago, a view pick stores the day grid's Date for its day", () => {
    beforeEach(() => {
      vi.stubEnv("TZ", "America/Santiago");
    });

    test("with 7 September 2025, which has no 00:00, disabled, DatePicker's month September stores 6 September at 00:00", async () => {
      const { root, onValueChange } = await single(context, {
        disabled: new Date(2025, 8, 7),
        defaultValue: new Date(2025, 8, 7, 12),
      });
      await pickCell(root, "month", "Sep");
      expect(onValueChange.mock.calls).toEqual([[new Date(2025, 8, 6)]]);
      expect(onValueChange.mock.calls[0]![0]!.getHours()).toBe(0);
    });

    test.each([
      // 1 September 1928 has no 00:00, but the 15th does
      ["15 September 1928", new Date(1928, 8, 14), "1928-09-15", "Sep", 0],
      // The week that holds 1 October 1998 starts on 27 September, which has
      // no 00:00, so the whole day grid is at 01:00
      ["15 October 1998", new Date(1998, 9, 14), "1998-10-15", "Oct", 1],
    ] as const)(
      "DatePicker's month view stores %s as a day pick of it does",
      async (_, before, isoDate, text, hours) => {
        const dayPick = await single(context, { defaultValue: before });
        await pickDay(dayPick.root, isoDate);
        const [[dayDate]] = dayPick.onValueChange.mock.calls as [[Date]];
        expect(dayDate.getHours()).toBe(hours);
        while (unmounts.length) await unmounts.pop()!();

        // A value on that day at 00:00, as an app might build it
        const viewPick = await single(context, {
          defaultValue: new Date(
            dayDate.getFullYear(),
            dayDate.getMonth(),
            dayDate.getDate(),
          ),
        });
        await pickCell(viewPick.root, "month", text);
        expect(viewPick.onValueChange.mock.calls).toEqual([[dayDate]]);
      },
    );

    test("with 4 to 7 September 2025 disabled, DateRangePicker on 7 September 12:00 to 8 September, From's month September gives 8 to 8 September at `to`'s instant", async () => {
      const to = new Date(2025, 8, 8);
      const { root, onValueChange } = await range(context, "from", {
        disabled: { from: new Date(2025, 8, 4), to: new Date(2025, 8, 7) },
        defaultValue: { from: new Date(2025, 8, 7, 12), to },
      });
      await pickCell(root, "month", "Sep");
      expect(onValueChange.mock.calls).toEqual([[{ from: to, to }]]);
    });
  });
});
