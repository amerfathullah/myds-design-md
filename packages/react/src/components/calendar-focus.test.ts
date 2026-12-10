// @vitest-environment happy-dom
// Where focus goes when one of the Calendar's own controls is pressed (#286).
// The caption's month and year toggles, previous and next, and the month and
// year views' buttons keep focus on a control in the calendar, never on
// `<body>` or, in DatePicker's and DateRangePicker's mobile dialogs, on the
// dialog itself:
// - previous, next and a caption toggle keep their DOM nodes across renders,
//   a parent's included, so a press leaves focus where it was;
// - a pick, or a caption toggle that opens or closes a view, moves focus to
//   the new view's current button: in the day view react-day-picker's tab
//   stop, in the month and year views the shown month or year if it is
//   enabled, else the first enabled one;
// - a Calendar with no `mode` has no day buttons, so there focus goes to the
//   caption's month toggle.
// A day keeps focus as before, and Escape in the day view still closes the
// popover or dialog (#289 makes it leave a month or year view first).
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Calendar } from "./calendar";
import { DatePicker } from "./date-picker";
import { DateRangePicker } from "./daterange-picker";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would. Returns the
// container, and a function that renders the element again, as a parent's
// own render does. The dialogs and popovers portal into `<body>`, outside it.
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(element));
  const rerender = () =>
    act(async () => root.render(createElement(element.type, element.props)));
  return { container, rerender };
}

// Focuses the element, as Tab does
const focus = (element: Element) =>
  act(async () => (element as HTMLElement).focus());

// Focuses the button and presses it, as Enter or a click on it does
async function press(button: Element) {
  await focus(button);
  await act(async () => (button as HTMLButtonElement).click());
}

// The element that has focus, which is never `<body>` or the open dialog
function focused() {
  const active = document.activeElement;
  expect(active).not.toBe(document.body);
  expect(active?.getAttribute("role")).not.toBe("dialog");
  return active as HTMLElement;
}

// Opens the calendar behind the picker's trigger number `index`, counted in
// the order the picker renders them, and returns the calendar's root, the
// element that carries `lang` in the one dialog or popover open
async function open(page: HTMLElement, index: number) {
  await press(page.querySelectorAll("button")[index]!);
  const [calendar, ...others] = document.querySelectorAll(
    '[role="dialog"] [lang]',
  );
  expect(others).toEqual([]);
  expect(calendar).toBeDefined();
  return calendar as HTMLElement;
}

// The caption's month or year toggle in the calendar `root`
function toggle(root: HTMLElement, view: "month" | "year") {
  const [month, year, ...others] = root.querySelectorAll(
    '[role="status"] button',
  );
  expect(others).toEqual([]);
  return (view === "month" ? month : year) as HTMLButtonElement;
}

// The one button in the month or year view's grid that reads `text`
function cell(root: HTMLElement, text: string) {
  const [button, ...others] = [
    ...root.querySelectorAll<HTMLButtonElement>('[role="grid"] button'),
  ].filter((button) => button.textContent === text);
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
}

// The one button in `root` named `name`
function named(root: HTMLElement, name: string) {
  const [button, ...others] = [...root.querySelectorAll("button")].filter(
    (button) => computeAccessibleName(button) === name,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
}

// The day button for `isoDate` in the day view
function day(root: HTMLElement, isoDate: string) {
  const button = root.querySelector<HTMLButtonElement>(
    `[data-day="${isoDate}"] button`,
  );
  expect(button).not.toBeNull();
  return button!;
}

// What the focused element is, in terms a test can compare: a day's ISO
// date, or a month or year view's cell, or another control's name
function describeFocus() {
  const active = focused();
  const isoDate = active.closest("[data-day]")?.getAttribute("data-day");
  if (isoDate) return `day ${isoDate}`;
  if (active.closest('[role="grid"]')) return `cell ${active.textContent}`;
  if (active.closest('[role="status"]')) return `caption ${active.textContent}`;
  return computeAccessibleName(active);
}

// The caption's month and year, as the toggles read
const caption = (root: HTMLElement) =>
  `${toggle(root, "month").textContent} ${toggle(root, "year").textContent}`;

const may15 = new Date(2026, 4, 15);

beforeEach(() => {
  // Today is 2 November 2026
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

// DatePicker's dialog's trigger comes first, then its popover's
describe.each([
  ["popover", 1],
  ["mobile dialog", 0],
])("DatePicker's %s, with 15 May 2026 picked", (_, trigger) => {
  const picker = () => createElement(DatePicker, { defaultValue: may15 });

  async function openPicker() {
    const page = await mount(picker());
    return { ...page, root: await open(page.container, trigger) };
  }

  test("the caption's \"May\" focuses the month view's May", async () => {
    const { root } = await openPicker();
    await press(toggle(root, "month"));
    expect(describeFocus()).toBe("cell May");
    expect(focused()).toBe(cell(root, "May"));
  });

  test("the caption's \"2026\" focuses the year view's 2026", async () => {
    const { root } = await openPicker();
    await press(toggle(root, "year"));
    expect(describeFocus()).toBe("cell 2026");
  });

  test('"May", then "Aug", focuses 15 August 2026, which it picked', async () => {
    const { root } = await openPicker();
    await press(toggle(root, "month"));
    await press(cell(root, "Aug"));
    expect(describeFocus()).toBe("day 2026-08-15");
    expect(day(root, "2026-08-15").getAttribute("tabindex")).toBe("0");
  });

  test('"2026", then "2027", focuses the month view\'s May', async () => {
    const { root } = await openPicker();
    await press(toggle(root, "year"));
    await press(cell(root, "2027"));
    expect(describeFocus()).toBe("cell May");
    expect(caption(root)).toBe("May 2027");
  });

  test("the open caption toggle, pressed again, focuses the selected day", async () => {
    const { root } = await openPicker();
    await press(toggle(root, "month"));
    await press(toggle(root, "month"));
    expect(describeFocus()).toBe("day 2026-05-15");
  });

  test('"Go to the Next Month" keeps focus, so a second press moves again', async () => {
    const { root } = await openPicker();
    const next = named(root, "Go to the Next Month");
    await press(next);
    expect(focused()).toBe(next);
    expect(caption(root)).toBe("June 2026");
    await act(async () => next.click());
    expect(focused()).toBe(next);
    expect(caption(root)).toBe("July 2026");
  });

  test('"Go to the Previous Month" keeps focus', async () => {
    const { root } = await openPicker();
    const previous = named(root, "Go to the Previous Month");
    await press(previous);
    expect(focused()).toBe(previous);
    expect(caption(root)).toBe("April 2026");
  });

  test("the month view's previous and next years keep focus", async () => {
    const { root } = await openPicker();
    await press(toggle(root, "month"));
    const next = named(root, "Go to the Next Year");
    await press(next);
    expect(focused()).toBe(next);
    expect(caption(root)).toBe("May 2027");
    const previous = named(root, "Go to the Previous Year");
    await press(previous);
    expect(focused()).toBe(previous);
    expect(caption(root)).toBe("May 2026");
  });

  test("with focus on the caption's \"May\", a parent's render leaves it there", async () => {
    const { root, rerender } = await openPicker();
    const month = toggle(root, "month");
    await focus(month);
    await rerender();
    expect(focused()).toBe(month);
  });

  test("with focus on a day, a parent's render leaves it there", async () => {
    const { root, rerender } = await openPicker();
    const may20 = day(root, "2026-05-20");
    await focus(may20);
    await rerender();
    expect(describeFocus()).toBe("day 2026-05-20");
  });

  test("Escape still closes it, after a pick, and returns focus to its trigger", async () => {
    const { container, root } = await openPicker();
    await press(toggle(root, "month"));
    await press(cell(root, "Aug"));
    await act(async () =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      ),
    );
    // The dialog's focus scope returns focus on a timer
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(
      container.querySelectorAll("button")[trigger],
    );
  });
});

// DateRangePicker's From dialog's trigger comes first, then its To dialog's,
// then its From popover's and its To popover's. Its From calendar disables
// every day after the range's end, so June 2026 on and every year after 2026.
describe.each([
  ["From popover", 2],
  ["From dialog", 0],
])("DateRangePicker's %s, with 12 to 28 May 2026 picked", (_, trigger) => {
  const picker = () =>
    createElement(DateRangePicker, {
      defaultValue: { from: new Date(2026, 4, 12), to: new Date(2026, 4, 28) },
    });

  async function openPicker() {
    const page = await mount(picker());
    return { ...page, root: await open(page.container, trigger) };
  }

  test('"May", then "Feb", focuses an enabled day of February', async () => {
    const { root } = await openPicker();
    await press(toggle(root, "month"));
    expect(describeFocus()).toBe("cell May");
    await press(cell(root, "Feb"));
    expect(describeFocus()).toBe("day 2026-02-12");
    expect(focused().hasAttribute("disabled")).toBe(false);
  });

  test('"2026", then "2026", focuses the month view\'s May', async () => {
    const { root } = await openPicker();
    await press(toggle(root, "year"));
    expect(describeFocus()).toBe("cell 2026");
    await press(cell(root, "2026"));
    expect(describeFocus()).toBe("cell May");
    expect(focused().hasAttribute("disabled")).toBe(false);
  });

  test("in June, whose month is disabled, the month view focuses January, the first enabled month", async () => {
    const { root } = await openPicker();
    await press(named(root, "Go to the Next Month"));
    expect(caption(root)).toBe("June 2026");
    await press(toggle(root, "month"));
    expect(cell(root, "Jun").disabled).toBe(true);
    expect(describeFocus()).toBe("cell Jan");
  });

  test("in 2027, whose year is disabled, the year view focuses 1900, the first enabled year", async () => {
    const { root } = await openPicker();
    await press(toggle(root, "month"));
    await press(named(root, "Go to the Next Year"));
    await press(toggle(root, "year"));
    expect(caption(root)).toBe("May 2027");
    expect(cell(root, "2027").disabled).toBe(true);
    expect(describeFocus()).toBe("cell 1900");
  });
});

describe("a Calendar with no `mode`, which has no day buttons", () => {
  test('"May", then "Aug", focuses the caption\'s month toggle', async () => {
    const { container } = await mount(
      createElement(Calendar, { month: may15 }),
    );
    const root = container.querySelector<HTMLElement>("[lang]")!;
    await press(toggle(root, "month"));
    expect(describeFocus()).toBe("cell May");
    await press(cell(root, "Aug"));
    expect(describeFocus()).toBe("caption August");
  });
});
