// @vitest-environment happy-dom
// The Calendar's month and year views are grids, as its day view is (#289):
// - one tab stop per view (a roving `tabIndex`): the cell the arrow keys last
//   moved to in that view, else the filled month or year if it's enabled,
//   else the first enabled cell;
// - ArrowLeft and ArrowRight move one cell in reading order (mirrored under
//   `dir="rtl"`), ArrowUp and ArrowDown one row, Home and End to the row's
//   ends, or with Ctrl the grid's; PageUp and PageDown change the month
//   view's year, and move the year view 12 years. Disabled cells are
//   skipped, and focus stops at the first and last enabled cell;
// - `aria-selected` marks the gridcell of the picker's value, the date a pick
//   in these views replaces, while the fill keeps marking the month or year
//   shown;
// - Escape in a month or year view goes back to the day view and focuses the
//   caption toggle that opened it, and leaves the popover or dialog open. A
//   second Escape closes it, as before.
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

// Presses `key` on the focused element. "Ctrl+" before it holds Ctrl.
// Returns whether anything prevented the key's default.
async function key(name: string) {
  const ctrlKey = name.startsWith("Ctrl+");
  const event = new KeyboardEvent("keydown", {
    key: name.replace("Ctrl+", ""),
    ctrlKey,
    bubbles: true,
    cancelable: true,
  });
  await act(async () => document.activeElement!.dispatchEvent(event));
  // The dialog's focus scope returns focus on a timer
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
  return event.defaultPrevented;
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

// The open grid in `root`
function grid(root: HTMLElement) {
  const [table, ...others] = root.querySelectorAll('[role="grid"]');
  expect(others).toEqual([]);
  expect(table).toBeDefined();
  return table as HTMLElement;
}

// The buttons in the open month or year view's grid
const cells = (root: HTMLElement) => [
  ...grid(root).querySelectorAll<HTMLButtonElement>("button"),
];

// The one button in the month or year view's grid that reads `text`
function cell(root: HTMLElement, text: string) {
  const [button, ...others] = cells(root).filter(
    (button) => button.textContent === text,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
}

// The text of each cell in the grid that Tab stops on. Every other cell
// must be out of the tab order.
function tabStops(root: HTMLElement) {
  const all = cells(root);
  const stops = all.filter((button) => button.tabIndex === 0);
  expect(
    all.filter((button) => !stops.includes(button) && button.tabIndex !== -1),
  ).toEqual([]);
  return stops.map((button) => button.textContent);
}

// The text of each gridcell with `aria-selected="true"`, and check that no
// other gridcell has `aria-selected` at all
function selected(root: HTMLElement) {
  const gridcells = [...grid(root).querySelectorAll('[role="gridcell"]')];
  const marked = gridcells.filter((td) => td.hasAttribute("aria-selected"));
  expect(
    marked.filter((td) => td.getAttribute("aria-selected") !== "true"),
  ).toEqual([]);
  return marked.map((td) => td.textContent);
}

// The text of each button the open view fills as the month or year shown
const filled = (root: HTMLElement) =>
  cells(root)
    .filter((button) => button.dataset.selected === "true")
    .map((button) => button.textContent);

// The one button in `root` named `name`
function named(root: HTMLElement, name: string) {
  const [button, ...others] = [...root.querySelectorAll("button")].filter(
    (button) => computeAccessibleName(button) === name,
  );
  expect(others).toEqual([]);
  expect(button).toBeDefined();
  return button!;
}

// The element that has focus, which is never `<body>` or the open dialog
function focused() {
  const active = document.activeElement;
  expect(active).not.toBe(document.body);
  expect(active?.getAttribute("role")).not.toBe("dialog");
  return active as HTMLElement;
}

// What has focus: a month or year view's cell, a caption toggle, a day, or
// another control's name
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
const range = { from: new Date(2026, 4, 12), to: new Date(2026, 4, 28) };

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
const datePickerPopover = 1;
const datePickerDialog = 0;
// DateRangePicker's From dialog's trigger comes first, then its To dialog's,
// then its From popover's and its To popover's
const fromPopover = 2;
const toPopover = 3;

async function openDatePicker(
  props: Parameters<typeof DatePicker>[0] = { defaultValue: may15 },
  trigger = datePickerPopover,
) {
  const page = await mount(createElement(DatePicker, props));
  return { ...page, root: await open(page.container, trigger) };
}

describe("DatePicker's popover, with 15 May 2026 picked", () => {
  test("the month view's only tab stop is May, the only gridcell with aria-selected", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    expect(tabStops(root)).toEqual(["May"]);
    expect(selected(root)).toEqual(["May"]);
    expect(filled(root)).toEqual(["May"]);
  });

  test("in the month view, the arrow keys, Home and Ctrl+End move focus and the tab stop", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    expect(describeFocus()).toBe("cell May");

    expect(await key("ArrowRight")).toBe(true);
    expect(describeFocus()).toBe("cell Jun");
    expect(tabStops(root)).toEqual(["Jun"]);

    await key("ArrowDown");
    expect(describeFocus()).toBe("cell Sep");
    await key("Home");
    expect(describeFocus()).toBe("cell Jul");
    await key("Ctrl+End");
    expect(describeFocus()).toBe("cell Dec");
    await key("ArrowUp");
    expect(describeFocus()).toBe("cell Sep");
    await key("End");
    expect(describeFocus()).toBe("cell Sep");
    await key("ArrowLeft");
    expect(describeFocus()).toBe("cell Aug");
    await key("Ctrl+Home");
    expect(describeFocus()).toBe("cell Jan");
    expect(tabStops(root)).toEqual(["Jan"]);
    // The value and the fill don't move with focus
    expect(selected(root)).toEqual(["May"]);
    expect(filled(root)).toEqual(["May"]);
  });

  test("ArrowRight and ArrowLeft wrap across rows, and stop at the grid's ends", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    await key("ArrowRight");
    await key("ArrowRight");
    expect(describeFocus()).toBe("cell Jul");
    await key("Ctrl+Home");
    expect(await key("ArrowLeft")).toBe(true);
    expect(describeFocus()).toBe("cell Jan");
    expect(await key("ArrowUp")).toBe(true);
    expect(describeFocus()).toBe("cell Jan");
    await key("Ctrl+End");
    await key("ArrowRight");
    await key("ArrowDown");
    expect(describeFocus()).toBe("cell Dec");
    expect(tabStops(root)).toEqual(["Dec"]);
  });

  test("after ArrowRight to Jun, Shift+Tab to the caption and Tab back lands on Jun", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    await key("ArrowRight");
    await focus(toggle(root, "year"));
    expect(tabStops(root)).toEqual(["Jun"]);
    await focus(cells(root).find((button) => button.tabIndex === 0)!);
    expect(describeFocus()).toBe("cell Jun");
  });

  test("the remembered cell resets when the view changes", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    await key("ArrowRight");
    await press(toggle(root, "month"));
    await press(toggle(root, "month"));
    expect(tabStops(root)).toEqual(["May"]);
    expect(describeFocus()).toBe("cell May");
  });

  test("in the month view, PageUp and PageDown change the year shown and keep the month", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    await key("ArrowRight");
    expect(await key("PageUp")).toBe(true);
    expect(caption(root)).toBe("May 2025");
    expect(describeFocus()).toBe("cell Jun");
    expect(tabStops(root)).toEqual(["Jun"]);
    // 2025 isn't the value's year
    expect(selected(root)).toEqual([]);
    await key("PageDown");
    await key("PageDown");
    expect(caption(root)).toBe("May 2027");
    expect(describeFocus()).toBe("cell Jun");
  });

  test("the year view's only tab stop is 2026; PageUp, PageDown and Ctrl+Home move 12 years and to 1900", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "year"));
    expect(tabStops(root)).toEqual(["2026"]);
    expect(selected(root)).toEqual(["2026"]);
    expect(describeFocus()).toBe("cell 2026");

    expect(await key("PageUp")).toBe(true);
    expect(describeFocus()).toBe("cell 2014");
    await key("PageDown");
    await key("PageDown");
    expect(describeFocus()).toBe("cell 2038");
    expect(tabStops(root)).toEqual(["2038"]);
    await key("Ctrl+Home");
    expect(describeFocus()).toBe("cell 1900");
    await key("Ctrl+End");
    expect(describeFocus()).toBe("cell 2099");
    await key("PageUp");
    expect(describeFocus()).toBe("cell 2087");
    await key("ArrowLeft");
    expect(describeFocus()).toBe("cell 2086");
    await key("ArrowDown");
    expect(describeFocus()).toBe("cell 2089");
    await key("Home");
    expect(describeFocus()).toBe("cell 2089");
    await key("End");
    expect(describeFocus()).toBe("cell 2091");
  });

  test("PageDown near the year view's end goes to the last year in the column", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "year"));
    await key("Ctrl+End");
    await key("ArrowUp");
    await key("ArrowUp");
    expect(describeFocus()).toBe("cell 2093");
    await key("PageDown");
    expect(describeFocus()).toBe("cell 2099");
  });

  test("Enter and Space aren't taken by the grid", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    expect(await key("Enter"), "Enter").toBe(false);
    expect(await key(" "), "Space").toBe(false);
  });

  test("Escape in the month view goes back to the day view and focuses the caption's month toggle; a second Escape closes the popover", async () => {
    const { container, root } = await openDatePicker();
    await press(toggle(root, "month"));
    await key("ArrowRight");
    await key("Escape");
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(grid(root).getAttribute("aria-label")).toBe("May 2026");
    expect(describeFocus()).toBe("caption May");
    expect(focused()).toBe(toggle(root, "month"));

    await key("Escape");
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(
      container.querySelectorAll("button")[datePickerPopover],
    );
  });

  test("Escape in the year view goes back to the day view and focuses the caption's year toggle", async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "year"));
    await key("PageUp");
    await key("Escape");
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(grid(root).getAttribute("aria-label")).toBe("May 2026");
    expect(describeFocus()).toBe("caption 2026");
  });

  test('Escape on "Go to the Next Year", or on the open caption toggle, leaves the month view', async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    await press(named(root, "Go to the Next Year"));
    await key("Escape");
    expect(grid(root).getAttribute("aria-label")).toBe("May 2027");
    expect(describeFocus()).toBe("caption May");

    await press(toggle(root, "year"));
    await focus(toggle(root, "year"));
    await key("Escape");
    expect(grid(root).getAttribute("aria-label")).toBe("May 2027");
    expect(describeFocus()).toBe("caption 2027");
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  });

  test("Escape in the day view closes the popover, as before", async () => {
    const { root } = await openDatePicker();
    await focus(toggle(root, "month"));
    await key("Escape");
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  test("Escape whose default is already prevented is left alone", async () => {
    const { root } = await openDatePicker();
    // Added before the view opens, so it runs before the Calendar's own
    const prevent = (event: Event) => event.preventDefault();
    window.addEventListener("keydown", prevent, true);
    try {
      await press(toggle(root, "month"));
      await key("Escape");
    } finally {
      window.removeEventListener("keydown", prevent, true);
    }
    // Radix doesn't close a layer whose Escape was prevented, and the view
    // stays as it is
    expect(grid(root).getAttribute("aria-label")).toBe("Choose the Month");
  });

  test("after \"Go to the Next Month\", the month view's May has aria-selected and the filled Jun doesn't", async () => {
    const { root } = await openDatePicker();
    await press(named(root, "Go to the Next Month"));
    await press(toggle(root, "month"));
    expect(filled(root)).toEqual(["Jun"]);
    expect(selected(root)).toEqual(["May"]);
    expect(tabStops(root)).toEqual(["Jun"]);
  });

  test('after "Go to the Next Year" in the month view, no month of 2027 has aria-selected, and the year view marks 2026 while 2027 is filled', async () => {
    const { root } = await openDatePicker();
    await press(toggle(root, "month"));
    await press(named(root, "Go to the Next Year"));
    expect(caption(root)).toBe("May 2027");
    expect(selected(root)).toEqual([]);
    expect(filled(root)).toEqual(["May"]);
    await press(toggle(root, "year"));
    expect(selected(root)).toEqual(["2026"]);
    expect(filled(root)).toEqual(["2027"]);
    expect(tabStops(root)).toEqual(["2027"]);
  });
});

describe("DatePicker's dialog, with 15 May 2026 picked", () => {
  test.each(["month", "year"] as const)(
    "Escape in the %s view goes back to the day view; a second Escape closes the dialog",
    async (view) => {
      const { container, root } = await openDatePicker(
        { defaultValue: may15 },
        datePickerDialog,
      );
      await press(toggle(root, view));
      await key("Escape");
      expect(document.querySelector('[role="dialog"]')).not.toBeNull();
      expect(grid(root).getAttribute("aria-label")).toBe("May 2026");
      expect(focused()).toBe(toggle(root, view));

      await key("Escape");
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(
        container.querySelectorAll("button")[datePickerDialog],
      );
    },
  );

  test("the year view's tab stop and keys work as in the popover", async () => {
    const { root } = await openDatePicker(
      { defaultValue: may15 },
      datePickerDialog,
    );
    await press(toggle(root, "year"));
    expect(tabStops(root)).toEqual(["2026"]);
    await key("ArrowDown");
    expect(describeFocus()).toBe("cell 2029");
  });
});

describe("an empty DatePicker", () => {
  test("no gridcell has aria-selected; Nov and 2026 are filled and are the tab stops", async () => {
    const { root } = await openDatePicker({});
    await press(toggle(root, "month"));
    expect(selected(root)).toEqual([]);
    expect(filled(root)).toEqual(["Nov"]);
    expect(tabStops(root)).toEqual(["Nov"]);
    await press(toggle(root, "year"));
    expect(selected(root)).toEqual([]);
    expect(filled(root)).toEqual(["2026"]);
    expect(tabStops(root)).toEqual(["2026"]);
  });
});

describe("DateRangePicker, with 12 to 28 May 2026 picked", () => {
  async function openRange(trigger: number, onValueChange = vi.fn()) {
    const page = await mount(
      createElement(DateRangePicker, { defaultValue: range, onValueChange }),
    );
    return { ...page, root: await open(page.container, trigger) };
  }

  test("the From calendar's year view skips the disabled years after 2026", async () => {
    const { root } = await openRange(fromPopover);
    await press(toggle(root, "year"));
    expect(tabStops(root)).toEqual(["2026"]);
    expect(selected(root)).toEqual(["2026"]);
    for (const name of [
      "ArrowRight",
      "ArrowDown",
      "End",
      "Ctrl+End",
      "PageDown",
    ]) {
      expect(await key(name)).toBe(true);
      expect(describeFocus(), name).toBe("cell 2026");
    }
    await key("ArrowLeft");
    expect(describeFocus()).toBe("cell 2025");
    await key("ArrowRight");
    await key("PageUp");
    expect(describeFocus()).toBe("cell 2014");
  });

  test("the From calendar's month view skips the disabled months after May", async () => {
    const { root } = await openRange(fromPopover);
    await press(toggle(root, "month"));
    expect(tabStops(root)).toEqual(["May"]);
    await key("ArrowRight");
    expect(describeFocus()).toBe("cell May");
    await key("ArrowUp");
    expect(describeFocus()).toBe("cell Feb");
  });

  test("PageDown to a year with every month disabled leaves no tab stop, and focuses the caption's month toggle", async () => {
    const { root } = await openRange(fromPopover);
    await press(toggle(root, "month"));
    await key("PageDown");
    expect(caption(root)).toBe("May 2027");
    expect(tabStops(root)).toEqual([]);
    expect(describeFocus()).toBe("caption May");
  });

  test("the To calendar marks its end, 28 May, with aria-selected", async () => {
    const { root } = await openRange(toPopover);
    await press(toggle(root, "month"));
    expect(selected(root)).toEqual(["May"]);
    await key("ArrowLeft");
    expect(describeFocus()).toBe("cell May");
    await key("ArrowRight");
    expect(describeFocus()).toBe("cell Jun");
  });

  test.each([
    ["From popover", fromPopover],
    ["To popover", toPopover],
    ["From dialog", 0],
    ["To dialog", 1],
  ])(
    "Escape in the %s's year view goes back to the day view; a second Escape closes it",
    async (_, trigger) => {
      const { container, root } = await openRange(trigger);
      await press(toggle(root, "year"));
      await key("Escape");
      expect(document.querySelector('[role="dialog"]')).not.toBeNull();
      expect(grid(root).getAttribute("aria-label")).toBe("May 2026");
      expect(focused()).toBe(toggle(root, "year"));

      await key("Escape");
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(
        container.querySelectorAll("button")[trigger],
      );
    },
  );

  test("a click on the From calendar's March still picks 12 March to 28 May", async () => {
    const onValueChange = vi.fn();
    const { root } = await openRange(fromPopover, onValueChange);
    await press(toggle(root, "month"));
    await press(cell(root, "Mar"));
    expect(onValueChange.mock.calls).toEqual([
      [{ from: new Date(2026, 2, 12), to: new Date(2026, 4, 28) }],
    ]);
  });
});

describe("an inline Calendar", () => {
  const inline = (props: Parameters<typeof Calendar>[0]) =>
    mount(createElement(Calendar, props)).then((page) => ({
      ...page,
      root: page.container.querySelector<HTMLElement>("[lang]")!,
    }));

  test("Escape in the month view goes back to the day view", async () => {
    const { root } = await inline({
      mode: "single",
      selected: may15,
      month: may15,
    });
    await press(toggle(root, "month"));
    expect(await key("Escape")).toBe(true);
    expect(grid(root).getAttribute("aria-label")).toBe("May 2026");
    expect(describeFocus()).toBe("caption May");
  });

  test("Escape outside it is left alone", async () => {
    const { root, container } = await inline({
      mode: "single",
      selected: may15,
      month: may15,
    });
    await press(toggle(root, "month"));
    const outside = container.appendChild(document.createElement("button"));
    await focus(outside);
    expect(await key("Escape")).toBe(false);
    expect(grid(root).getAttribute("aria-label")).toBe("Choose the Month");
    outside.remove();
  });

  test('under dir="rtl", ArrowLeft and ArrowRight are swapped', async () => {
    const { root } = await inline({
      mode: "single",
      selected: may15,
      month: may15,
      dir: "rtl",
    });
    await press(toggle(root, "month"));
    await key("ArrowLeft");
    expect(describeFocus()).toBe("cell Jun");
    await key("ArrowRight");
    await key("ArrowRight");
    expect(describeFocus()).toBe("cell Apr");
  });

  test("a parent's render leaves focus and the tab stop where the keys put them", async () => {
    const { root, rerender } = await inline({
      mode: "single",
      selected: may15,
      month: may15,
    });
    await press(toggle(root, "month"));
    await key("ArrowRight");
    await key("ArrowDown");
    await rerender();
    expect(describeFocus()).toBe("cell Sep");
    expect(tabStops(root)).toEqual(["Sep"]);
  });

  test('without `mode`, or with `mode="multiple"`, no gridcell has aria-selected', async () => {
    const { root } = await inline({ month: may15 });
    await press(toggle(root, "month"));
    expect(selected(root)).toEqual([]);
    expect(tabStops(root)).toEqual(["May"]);
    await press(toggle(root, "year"));
    expect(selected(root)).toEqual([]);

    const multiple = await inline({
      mode: "multiple",
      selected: [may15],
      month: may15,
    });
    await press(toggle(multiple.root, "month"));
    expect(selected(multiple.root)).toEqual([]);
  });

  test("a range Calendar without `daterange` marks the range's end", async () => {
    const { root } = await inline({
      mode: "range",
      selected: { from: may15, to: new Date(2027, 1, 3) },
      month: may15,
    });
    await press(toggle(root, "year"));
    expect(selected(root)).toEqual(["2027"]);
    expect(filled(root)).toEqual(["2026"]);
    await press(cell(root, "2027"));
    expect(selected(root)).toEqual(["Feb"]);
  });

  test("PageDown and PageUp stop at the furthest enabled year in the column, short of 12 years", async () => {
    const { root } = await inline({
      mode: "single",
      selected: may15,
      month: may15,
      disabled: [
        { after: new Date(2030, 11, 31) },
        { before: new Date(2020, 0, 1) },
      ],
    });
    await press(toggle(root, "year"));
    await key("PageDown");
    expect(describeFocus()).toBe("cell 2029");
    await key("PageDown");
    expect(describeFocus()).toBe("cell 2029");
    await key("PageUp");
    expect(describeFocus()).toBe("cell 2020");
  });

  test("a view with no enabled cell has no tab stop", async () => {
    const { root } = await inline({
      mode: "single",
      selected: may15,
      month: may15,
      disabled: true,
    });
    await press(toggle(root, "month"));
    expect(tabStops(root)).toEqual([]);
    expect(describeFocus()).toBe("caption May");
  });
});
