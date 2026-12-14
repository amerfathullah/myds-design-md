// @vitest-environment happy-dom
// The month view works in the year of the month the day view shows, however
// that month changed (#300). react-day-picker's keys in the day grid (the
// arrows, PageUp and PageDown, with or without Shift, Home and End) move the
// month shown, and the caption with it, when focus leaves the month. The
// month view read a year of its own, which only Calendar's own buttons and
// picks kept in step. So after a key crossed into another year, the month
// view under "January / 2027" filled no month, its "Jan" stored a day in
// 2026, its previous and next stepped from 2026, and they stopped at
// `minYear` and `maxYear` by 2026 rather than by the year shown.
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import type { DateRange } from "react-day-picker";
import { format } from "date-fns";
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

// Focuses the element, as Tab does
const focus = (element: Element) =>
  act(async () => (element as HTMLElement).focus());

// Presses `key` on the element that has focus, `times` times
async function keyDown(key: string, init: KeyboardEventInit = {}, times = 1) {
  for (let i = 0; i < times; i++)
    await act(async () =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, ...init }),
      ),
    );
}

// Presses the button, as a click does
const press = (button: Element) =>
  act(async () => (button as HTMLButtonElement).click());

// The number of the trigger that opens each calendar, in the order the
// pickers render their triggers: DatePicker its dialog's trigger, then its
// popover's; DateRangePicker its dialogs' From and To triggers, then its
// popovers'
const triggers = {
  popover: { DatePicker: 1, From: 2, To: 3 },
  dialog: { DatePicker: 0, From: 0, To: 1 },
} as const;
type Container = keyof typeof triggers;
type Picker = keyof (typeof triggers)[Container];

// A day as "yyyy-MM-dd"
const iso = (date: Date | undefined) =>
  date ? format(date, "yyyy-MM-dd") : "-";

// A day from "yyyy-MM-dd", at local midnight
function parse(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y!, m! - 1, d);
}

// Mounts `picker` with `value` ("yyyy-MM-dd" for DatePicker, "from..to" for
// DateRangePicker) and `props`, opens its calendar in `container`, and
// returns the calendar's root (the element in the one open dialog or popover
// that carries `lang`) and each value `onValueChange` got, in the same form
async function calendar(
  picker: Picker,
  container: Container,
  value: string,
  props: Record<string, unknown> = {},
) {
  const calls: string[] = [];
  const element =
    picker === "DatePicker"
      ? createElement(DatePicker, {
          ...props,
          defaultValue: parse(value),
          onValueChange: (date?: Date) => calls.push(iso(date)),
        })
      : createElement(DateRangePicker, {
          ...props,
          defaultValue: {
            from: parse(value.split("..")[0]!),
            to: parse(value.split("..")[1]!),
          },
          onValueChange: (range?: DateRange) =>
            calls.push(`${iso(range?.from)}..${iso(range?.to)}`),
        });
  const page = await mount(element);
  await press(page.querySelectorAll("button")[triggers[container][picker]]!);
  const [root, ...others] = document.querySelectorAll('[role="dialog"] [lang]');
  expect(others).toEqual([]);
  expect(root).toBeDefined();
  return { root: root as HTMLElement, calls };
}

// The caption's month and year toggles
function toggles(root: HTMLElement) {
  const buttons = [...root.querySelectorAll('[role="status"] button')];
  expect(buttons).toHaveLength(2);
  return buttons;
}

// The caption, as "Month / Year"
const caption = (root: HTMLElement) =>
  toggles(root)
    .map((button) => button.textContent)
    .join(" / ");

// Focuses the day `isoDate` in the day view, as Tab would
async function focusDay(root: HTMLElement, isoDate: string) {
  const [button, ...others] = root.querySelectorAll(
    `[data-day="${isoDate}"]:not([data-outside]) > button`,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  await focus(button!);
}

// The buttons in the month view's grid
const cells = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLButtonElement>('[role="grid"] button'),
];

// The one button in the month view's grid that reads `text`
function cell(root: HTMLElement, text: string) {
  const [button, ...others] = cells(root).filter(
    (button) => button.textContent === text,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
}

// The text of each button the month view fills as the month shown
const filled = (root: HTMLElement) =>
  cells(root)
    .filter((button) => button.dataset.selected === "true")
    .map((button) => button.textContent);

// The month view's button labelled `label`
function navButton(root: HTMLElement, label: string) {
  const button = root.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  );
  expect(button).not.toBeNull();
  return button!;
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

// Each calendar's value, by the day its keys start from. In a one-day
// range, To's earlier days are disabled, and From's later ones, so the From
// ranges run on past the years the keys reach.
const values = {
  // 31 December 2026, and 1 January 2026 under `locale="ms"`
  "2026-12-31": {
    DatePicker: "2026-12-31",
    From: "2026-12-31..2027-04-30",
    To: "2026-12-31..2026-12-31",
  },
  "2026-01-01": {
    DatePicker: "2026-01-01",
    From: "2026-01-01..2026-04-30",
    To: "2025-11-01..2026-01-01",
  },
  "2026-05-15": {
    DatePicker: "2026-05-15",
    From: "2026-05-15..2035-12-31",
    To: "2026-05-15..2026-05-15",
  },
} as const;

describe.each([
  ["DatePicker", "popover"],
  ["DatePicker", "dialog"],
  ["From", "popover"],
  ["From", "dialog"],
  ["To", "popover"],
  ["To", "dialog"],
] as const)("%s's %s calendar", (picker, container) => {
  test.each([
    // locale, start, key, caption after it, the shown month's cell, its pick
    [
      "en",
      "2026-12-31",
      "ArrowRight",
      "January / 2027",
      "Jan",
      {
        DatePicker: "2027-01-31",
        From: "2027-01-31..2027-04-30",
        To: "2026-12-31..2027-01-31",
      },
    ],
    [
      "ms",
      "2026-01-01",
      "ArrowLeft",
      "Disember / 2025",
      "Dis",
      {
        DatePicker: "2025-12-01",
        From: "2025-12-01..2026-04-30",
        To: "2025-11-01..2025-12-01",
      },
    ],
  ] as const)(
    'after a key crosses a year (`locale="%s"`), the month view shows the caption\'s year',
    async (locale, start, arrow, shown, monthCell, picked) => {
      const { root, calls } = await calendar(
        picker,
        container,
        values[start][picker],
        { locale },
      );
      await focusDay(root, start);
      await keyDown(arrow);
      expect(caption(root)).toBe(shown);
      await press(toggles(root)[0]!);
      // The month the day view showed is filled, and picking it keeps its
      // year
      expect(caption(root)).toBe(shown);
      expect(filled(root)).toEqual([monthCell]);
      expect(cell(root, monthCell).disabled).toBe(false);
      await press(cell(root, monthCell));
      expect(calls).toEqual([picked[picker]]);
      expect(caption(root)).toBe(shown);
    },
  );

  test("after Shift+PageDown ×3 from 15 May 2026, the month view fills May under 2029, and its previous and next step from 2029", async () => {
    const { root } = await calendar(
      picker,
      container,
      values["2026-05-15"][picker],
    );
    await focusDay(root, "2026-05-15");
    await keyDown("PageDown", { shiftKey: true }, 3);
    expect(caption(root)).toBe("May / 2029");
    await press(toggles(root)[0]!);
    expect(filled(root)).toEqual(["May"]);

    await press(navButton(root, "Go to the Next Year"));
    expect(caption(root)).toBe("May / 2030");
    expect(filled(root)).toEqual(["May"]);

    await press(navButton(root, "Go to the Previous Year"));
    await press(navButton(root, "Go to the Previous Year"));
    expect(caption(root)).toBe("May / 2028");
    expect(filled(root)).toEqual(["May"]);
  });

  test("with `minYear={2020} maxYear={2030}`, after Shift+PageDown ×4 from 15 May 2026, the month view's next is disabled and previous enabled", async () => {
    const { root } = await calendar(
      picker,
      container,
      values["2026-05-15"][picker],
      { minYear: 2020, maxYear: 2030 },
    );
    await focusDay(root, "2026-05-15");
    await keyDown("PageDown", { shiftKey: true }, 4);
    expect(caption(root)).toBe("May / 2030");
    await press(toggles(root)[0]!);
    expect(caption(root)).toBe("May / 2030");
    expect(navButton(root, "Go to the Next Year").disabled).toBe(true);
    expect(navButton(root, "Go to the Previous Year").disabled).toBe(false);
  });
});
