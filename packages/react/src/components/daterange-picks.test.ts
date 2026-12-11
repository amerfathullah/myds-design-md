// @vitest-environment happy-dom
// What a pick in DateRangePicker's From and To calendars does to the value
// (#292). A From pick sets only `from`, and a To pick only `to`; the other
// end keeps the Date the picker held, or stays unset. Picking the day an end
// already holds keeps the value, its time of day included. With
// `excludeDisabled`, a pick whose range would hold a disabled day keeps the
// picked day and clears the other end. `onValueChange` gets a DateRange with
// both keys on every pick, never `undefined`. Each case runs in the Dialog
// the picker renders below `lg:` and in the Popover it renders from `lg:` up.
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import type { DateRange, Matcher } from "react-day-picker";
import { format } from "date-fns";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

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

// The errors React reports from an event handler, which reach `window`
let errors: unknown[] = [];
const recordError = (event: ErrorEvent) => {
  event.preventDefault();
  errors.push(event.error);
};

beforeEach(() => {
  // An empty picker opens on today's month, May 2026
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 4, 15, 12));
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
  vi.useRealTimers();
  expect(errors).toEqual([]);
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

// Presses the button, as a click does
const press = (button: Element) =>
  act(async () => (button as HTMLButtonElement).click());

// The index of each trigger, in the order the picker renders them: its
// Dialog's From and To triggers, then its Popover's
const contexts = {
  dialog: { from: 0, to: 1 },
  popover: { from: 2, to: 3 },
} as const;
type Context = keyof typeof contexts;
type End = "from" | "to";

// A day as "yyyy-MM-dd", or "-" for an unset end
const day = (date: Date | undefined) =>
  date ? format(date, "yyyy-MM-dd") : "-";

// A range as "from..to", or "undefined"
const formatRange = (range: DateRange | undefined) =>
  range ? `${day(range.from)}..${day(range.to)}` : String(range);

// DateRangePicker's props
type Props = Parameters<typeof DateRangePicker>[0];

// Mounts a DateRangePicker with `props` and `onValueChange` mocked, opens
// the calendar behind `end`'s trigger in `context`, and returns the open
// calendar's root (the element in the dialog that carries `lang`), the page
// and the mock
async function openCalendar(context: Context, end: End, props: Props) {
  const onValueChange = vi.fn<(range: DateRange) => void>();
  const page = await mount(
    createElement(DateRangePicker, { ...props, onValueChange }),
  );
  await press(page.querySelectorAll("button")[contexts[context][end]]!);
  const [root, ...others] = document.querySelectorAll('[role="dialog"] [lang]');
  expect(others).toEqual([]);
  expect(root).toBeDefined();
  return { root: root as HTMLElement, page, onValueChange };
}

// The dates the context's From and To triggers show
const triggerDates = (page: HTMLElement, context: Context) =>
  (["from", "to"] as const).map(
    (end) =>
      page.querySelectorAll("button")[contexts[context][end]]!.lastChild!
        .textContent,
  );

// Picks the day `isoDate` in the open calendar `root`, by its button
async function pickDay(root: HTMLElement, isoDate: string) {
  const [button, ...others] = root.querySelectorAll(
    `[data-day="${isoDate}"]:not([data-outside]) > button`,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  await press(button!);
}

// Opens the year view of the open calendar `root` from its caption, and
// picks the year `year`
async function pickYear(root: HTMLElement, year: string) {
  const [, toggle, ...others] = root.querySelectorAll('[role="status"] button');
  expect(others).toEqual([]);
  await press(toggle!);
  const [cell, ...more] = [
    ...root.querySelectorAll('[role="grid"] button'),
  ].filter((button) => button.textContent === year);
  expect(more).toEqual([]);
  expect(cell).toBeDefined();
  await press(cell!);
}

// Mounts a picker with `props`, opens `end`'s calendar in `context`, picks
// the day `isoDate`, and returns each `onValueChange` call as "from..to",
// the dates the context's triggers show, and the calls' arguments
async function choose(
  context: Context,
  end: End,
  isoDate: string,
  props: Props,
) {
  const { root, page, onValueChange } = await openCalendar(context, end, props);
  await pickDay(root, isoDate);
  return {
    calls: onValueChange.mock.calls.map(([range]) => formatRange(range)),
    triggers: triggerDates(page, context),
    args: onValueChange.mock.calls.map(([range]) => range),
  };
}

const may = (date: number, hours = 0) => new Date(2026, 4, date, hours);

describe.each(Object.keys(contexts) as Context[])("In the %s", (context) => {
  describe("a pick sets only its own end", () => {
    test("12–28 May, To 28 May keeps 12–28 May, with one call", async () => {
      const { calls, triggers } = await choose(context, "to", "2026-05-28", {
        defaultValue: { from: may(12), to: may(28) },
      });
      expect(calls).toEqual(["2026-05-12..2026-05-28"]);
      expect(triggers).toEqual(["12 May 2026", "28 May 2026"]);
    });

    test("12 May 2026–3 Feb 2027, To 3 Feb 2027 keeps the range", async () => {
      const { calls, triggers } = await choose(context, "to", "2027-02-03", {
        defaultValue: { from: may(12), to: new Date(2027, 1, 3) },
      });
      expect(calls).toEqual(["2026-05-12..2027-02-03"]);
      expect(triggers).toEqual(["12 May 2026", "03 Feb 2027"]);
    });

    test.each([
      ["to", "2026-05-20", "2026-05-12..2026-05-20"],
      ["to", "2026-05-12", "2026-05-12..2026-05-12"],
      ["from", "2026-05-20", "2026-05-20..2026-05-28"],
    ] as const)(
      "12–28 May, a %s pick of %s gives %s",
      async (end, isoDate, expected) => {
        const { calls } = await choose(context, end, isoDate, {
          defaultValue: { from: may(12), to: may(28) },
        });
        expect(calls).toEqual([expected]);
      },
    );

    test("an empty picker, To 20 May sets only `to`, and the From calendar then disables only the days after it", async () => {
      const { root, page, onValueChange } = await openCalendar(
        context,
        "to",
        {},
      );
      await pickDay(root, "2026-05-20");
      expect(
        onValueChange.mock.calls.map(([range]) => formatRange(range)),
      ).toEqual(["-..2026-05-20"]);
      expect(onValueChange.mock.calls[0]![0]).toHaveProperty("from");
      expect(triggerDates(page, context)).toEqual([
        "dd / mm / yyyy",
        "20 May 2026",
      ]);
      // Close the To calendar, and let its close finish before opening the
      // From calendar: a popover opened while the last one is still
      // returning focus to its trigger can close again at once
      await act(async () => {
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
      });
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
      await press(page.querySelectorAll("button")[contexts[context].from]!);
      const [from] = document.querySelectorAll('[role="dialog"] [lang]');
      const disabled = [
        ...from!.querySelectorAll("[data-day]:not([data-outside])"),
      ]
        .filter((cell) => cell.querySelector("button")!.disabled)
        .map((cell) => cell.getAttribute("data-day"));
      expect(disabled).toEqual(
        Array.from({ length: 11 }, (_, i) => `2026-05-${21 + i}`),
      );
    });
  });

  describe("with only `to` set", () => {
    test.each([
      ["from", "2026-05-15", "2026-05-15..2026-05-28"],
      ["to", "2026-05-20", "-..2026-05-20"],
    ] as const)(
      "a %s pick of %s gives %s, and nothing throws",
      async (end, isoDate, expected) => {
        const { calls, args } = await choose(context, end, isoDate, {
          defaultValue: { from: undefined, to: may(28) },
        });
        expect(calls).toEqual([expected]);
        expect(args.every((range) => range !== undefined)).toBe(true);
      },
    );
  });

  test("18 Jun 12:00–18 Jun 12:00, To 18 Jun keeps both ends at 12:00, with a new Date for `to`", async () => {
    const value = {
      from: new Date(2026, 5, 18, 12),
      to: new Date(2026, 5, 18, 12),
    };
    const { args } = await choose(context, "to", "2026-06-18", { value });
    expect(args).toEqual([value]);
    expect(args[0]!.from).toBe(value.from);
    expect(args[0]!.to).not.toBe(value.to);
  });

  test("12–28 May, To's year view 2027 gives 12 May–28 May 2027, keeping `from`'s Date", async () => {
    const value = { from: may(12), to: may(28) };
    const { root, onValueChange } = await openCalendar(context, "to", {
      value,
    });
    await pickYear(root, "2027");
    const args = onValueChange.mock.calls.map(([range]) => range);
    expect(args).toEqual([{ from: may(12), to: new Date(2027, 4, 28) }]);
    expect(args[0]!.from).toBe(value.from);
    expect(args[0]!.to).not.toBe(value.to);
  });

  test("12 May 2025 18:00–12 May 2026 06:00, From's year view 2026 gives 12 May 2026 00:00–06:00, keeping `to`'s Date", async () => {
    const value = { from: new Date(2025, 4, 12, 18), to: may(12, 6) };
    const { root, onValueChange } = await openCalendar(context, "from", {
      value,
    });
    await pickYear(root, "2026");
    const args = onValueChange.mock.calls.map(([range]) => range);
    expect(args).toEqual([{ from: may(12), to: may(12, 6) }]);
    expect(args[0]!.from).not.toBe(value.from);
    expect(args[0]!.to).toBe(value.to);
  });

  describe("with `excludeDisabled` and 20 May disabled", () => {
    const props = (from: number, to: number) => ({
      defaultValue: { from: may(from), to: may(to) },
      disabled: may(20) as Matcher,
      excludeDisabled: true,
    });

    test.each([
      ["12–18 May", "to", "2026-05-25", "-..2026-05-25", 12, 18],
      ["22–28 May", "from", "2026-05-15", "2026-05-15..-", 22, 28],
      ["12–18 May", "to", "2026-05-16", "2026-05-12..2026-05-16", 12, 18],
      ["12–28 May", "from", "2026-05-12", "2026-05-12..2026-05-28", 12, 28],
    ] as const)(
      "on %s, a %s pick of %s gives %s",
      async (_, end, isoDate, expected, from, to) => {
        const { calls, args } = await choose(
          context,
          end,
          isoDate,
          props(from, to),
        );
        expect(calls).toEqual([expected]);
        // Both keys, even when one end is cleared
        expect(Object.keys(args[0]!).sort()).toEqual(["from", "to"]);
      },
    );
  });

  test("with `excludeDisabled` and 20 May 2026 disabled, From's year view 2025 on 12–28 May gives 12 May 2025 and clears `to`", async () => {
    const { root, onValueChange } = await openCalendar(context, "from", {
      defaultValue: { from: may(12), to: may(28) },
      disabled: may(20),
      excludeDisabled: true,
    });
    await pickYear(root, "2025");
    expect(onValueChange.mock.calls.map(([range]) => range)).toEqual([
      { from: new Date(2025, 4, 12), to: undefined },
    ]);
  });

  test("an untyped `max={7}` doesn't reach the calendars: on 12–28 May, To 20 May gives 12–20 May", async () => {
    const { calls } = await choose(context, "to", "2026-05-20", {
      defaultValue: { from: may(12), to: may(28) },
      ...({ max: 7 } as object),
    });
    expect(calls).toEqual(["2026-05-12..2026-05-20"]);
  });
});
