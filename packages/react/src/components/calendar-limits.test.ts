// @vitest-environment happy-dom
// `minYear` and `maxYear` limit what DatePicker and DateRangePicker can pick
// (#373). Only the previous and next buttons and the year view kept to them:
// the day view's keys walked past them, and the first and last months' grids
// show a few days past them that a click picked. With today outside them, the
// calendar opened on today. Those days are now disabled, as the author's own
// `disabled` days are, and the calendar opens on the nearest month inside.
// The style package's calendar-limits.test.mjs checks real keys and clicks in
// Chromium.
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import type { DateRange, Matcher } from "react-day-picker";
import { format } from "date-fns";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { DatePicker } from "./date-picker";
import { DateRangePicker } from "./daterange-picker";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

beforeEach(() => {
  vi.useFakeTimers({
    now: new Date(2026, 10, 20, 12),
    toFake: ["Date"],
  });
});
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  vi.useRealTimers();
});

const press = (button: Element) =>
  act(async () => (button as HTMLButtonElement).click());

// Presses `key` on the element that has focus
const keyDown = (key: string, shiftKey = false) =>
  act(async () =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, shiftKey, bubbles: true }),
    ),
  );

// A day as "yyyy-MM-dd", and one from it, at local midnight
const iso = (date: Date | undefined) =>
  date ? format(date, "yyyy-MM-dd") : "-";
const parse = (isoDate: string) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y!, m! - 1, d);
};

type Limits = {
  minYear?: number;
  maxYear?: number;
  disabled?: Matcher | Matcher[];
};
const pickers = ["DatePicker", "From", "To"] as const;
type Picker = (typeof pickers)[number];
// The number of the trigger that opens each calendar: the dialogs' triggers
// come before the popovers'
const triggers = {
  dialog: { DatePicker: 0, From: 0, To: 1 },
  popover: { DatePicker: 1, From: 2, To: 3 },
} as const;

// Opens `picker`'s calendar with `value` as the day it shows. For From and To
// it's that end, and the other end is open. Returns the calendar's root, the
// trigger, and the days `onValueChange` got for it.
async function open(
  picker: Picker,
  value: string | undefined,
  limits: Limits,
  container: keyof typeof triggers = "popover",
) {
  const page = document.body.appendChild(document.createElement("div"));
  const root = createRoot(page);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    page.remove();
  });
  const stored: string[] = [];
  const day = value === undefined ? undefined : parse(value);
  const end = picker === "To" ? "to" : "from";
  await act(async () =>
    root.render(
      picker === "DatePicker"
        ? createElement(DatePicker, {
            ...limits,
            defaultValue: day,
            onValueChange: (date?: Date) => stored.push(iso(date)),
          })
        : createElement(DateRangePicker, {
            ...limits,
            defaultValue: { from: undefined, [end]: day },
            onValueChange: (range?: DateRange) =>
              stored.push(iso(range?.[end])),
          }),
    ),
  );
  const trigger = page.querySelectorAll("button")[triggers[container][picker]]!;
  await press(trigger);
  const [calendar, ...others] = document.querySelectorAll<HTMLElement>(
    '[role="dialog"] [lang]',
  );
  expect(others).toEqual([]);
  expect(calendar).toBeDefined();
  return { calendar: calendar!, trigger, stored };
}

const toggles = (calendar: HTMLElement) => [
  ...calendar.querySelectorAll('[role="status"] button'),
];
const caption = (calendar: HTMLElement) =>
  toggles(calendar)
    .map((toggle) => toggle.textContent)
    .join(" ");
const dayButton = (calendar: HTMLElement, isoDate: string) =>
  calendar.querySelector<HTMLButtonElement>(`[data-day="${isoDate}"] button`)!;
const cell = (calendar: HTMLElement, text: string) =>
  [
    ...calendar.querySelectorAll<HTMLButtonElement>('[role="grid"] button'),
  ].find((button) => button.textContent === text)!;
// The day that has focus
const focusedDay = () =>
  document.activeElement?.closest("[data-day]")?.getAttribute("data-day");

// Each limit: its last day inside, the first day outside, and the keys that
// would leave it
const ends = [
  {
    limits: { maxYear: 2030 },
    inside: "2030-12-31",
    outside: "2031-01-01",
    shown: "December 2030",
    keys: ["ArrowRight", "ArrowDown", "PageDown", "Shift+PageDown", "End"],
  },
  {
    limits: { minYear: 2020 },
    inside: "2020-01-01",
    outside: "2019-12-31",
    shown: "January 2020",
    keys: ["ArrowLeft", "ArrowUp", "PageUp", "Shift+PageUp", "Home"],
  },
  {
    limits: {},
    inside: "2099-12-31",
    outside: "2100-01-01",
    shown: "December 2099",
    keys: ["ArrowRight"],
  },
  // 1 January 1900 is a Monday, so its grid shows 31 December
  {
    limits: {},
    inside: "1900-01-01",
    outside: "1899-12-31",
    shown: "January 1900",
    keys: ["ArrowLeft"],
  },
];

describe.each(pickers)("%s", (picker) => {
  describe.each(ends)(
    "with $limits, at $inside",
    ({ limits, inside, outside, shown, keys }) => {
      test.each(keys)("%s stays on the day", async (key) => {
        const { calendar, stored } = await open(picker, inside, limits);
        expect(focusedDay()).toBe(inside);
        await keyDown(key.replace("Shift+", ""), key.startsWith("Shift+"));
        expect(focusedDay()).toBe(inside);
        expect(caption(calendar)).toBe(shown);
        expect(stored).toEqual([]);
      });

      test.each(["popover", "dialog"] as const)(
        "in the %s, the day outside is shown disabled, and a press on it picks nothing",
        async (container) => {
          const { calendar, stored } = await open(
            picker,
            inside,
            limits,
            container,
          );
          const button = dayButton(calendar, outside);
          expect(button.disabled).toBe(true);
          await press(button);
          expect(stored).toEqual([]);
          expect(dayButton(calendar, inside).disabled).toBe(false);
        },
      );
    },
  );

  test("the day inside the limit can be picked", async () => {
    const { calendar, stored } = await open(picker, "2030-12-30", {
      maxYear: 2030,
    });
    await keyDown("ArrowRight");
    expect(focusedDay()).toBe("2030-12-31");
    await press(dayButton(calendar, "2030-12-31"));
    expect(stored).toEqual(["2030-12-31"]);
  });

  test("the author's own `disabled` still applies, alone and in an array", async () => {
    // 31 December 2030 is a Tuesday
    const tuesdays = { dayOfWeek: [2] };
    for (const disabled of [tuesdays, [tuesdays]]) {
      const { calendar } = await open(picker, "2030-12-30", {
        maxYear: 2030,
        disabled,
      });
      expect(dayButton(calendar, "2030-12-31").disabled).toBe(true);
      expect(dayButton(calendar, "2030-12-28").disabled).toBe(false);
      expect(dayButton(calendar, "2031-01-01").disabled).toBe(true);
      await keyDown("ArrowRight");
      expect(focusedDay()).toBe("2030-12-30");
      await unmounts.pop()!();
    }
  });

  test.each([
    [{ maxYear: 2008 }, "December 2008", 2008],
    [{ minYear: 2040 }, "January 2040", 2040],
  ])(
    "with no value and %o, opens on the nearest month inside, with focus on a day in it",
    async (limits, shown, year) => {
      const { calendar, stored } = await open(picker, undefined, limits);
      expect(caption(calendar)).toBe(shown);
      expect(focusedDay()).toMatch(new RegExp(`^${year}-`));
      await press(document.activeElement!);
      expect(stored).toHaveLength(1);
      expect(stored[0]).toMatch(new RegExp(`^${year}-`));
    },
  );

  test("with today inside the limits and no value, opens on today", async () => {
    await open(picker, undefined, { minYear: 2026, maxYear: 2026 });
    expect(focusedDay()).toBe("2026-11-20");
  });

  test("a value outside the limits stays, and the calendar opens inside them", async () => {
    const { calendar, trigger, stored } = await open(picker, "2031-06-05", {
      maxYear: 2030,
    });
    expect(caption(calendar)).toBe("December 2030");
    expect(focusedDay()).toMatch(/^2030-12-/);
    expect(trigger.textContent).toContain("05 Jun 2031");
    expect(stored).toEqual([]);
  });

  test("the month and year views store no day outside the limits", async () => {
    const limits = { minYear: 2020, maxYear: 2030 };
    const { calendar, stored } = await open(picker, "2031-06-05", limits);
    await press(toggles(calendar)[1]!);
    await press(cell(calendar, "2030"));
    await press(cell(calendar, "Dec"));
    expect(caption(calendar)).toBe("December 2030");
    expect(stored.length).toBeGreaterThan(0);
    for (const day of stored) expect(day).toMatch(/^2030-/);
  });
});

test("a picker that `disabled` turns off stays off, and the limits turn none off", async () => {
  const page = document.body.appendChild(document.createElement("div"));
  const root = createRoot(page);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    page.remove();
  });
  const off = async (props: Limits) => {
    await act(async () => root.render(createElement(DatePicker, props)));
    return [...page.querySelectorAll("button")].map((b) => b.disabled);
  };
  expect(await off({ maxYear: 2008, disabled: true })).toEqual([true, true]);
  expect(await off({ maxYear: 2008 })).toEqual([false, false]);
});

test("limits below the year 100 are those years, not ones in the 1900s", async () => {
  const value = new Date(0);
  value.setFullYear(50, 11, 31);
  value.setHours(0, 0, 0, 0);
  const page = document.body.appendChild(document.createElement("div"));
  const root = createRoot(page);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    page.remove();
  });
  await act(async () =>
    root.render(
      createElement(DatePicker, {
        defaultValue: value,
        minYear: 40,
        maxYear: 50,
      }),
    ),
  );
  await press(page.querySelectorAll("button")[1]!);
  expect(focusedDay()).toBe("0050-12-31");
  await keyDown("ArrowRight");
  expect(focusedDay()).toBe("0050-12-31");
});
