// @vitest-environment happy-dom
//
// Where focus goes when the control a user presses is removed, hidden or
// disabled by that press (#498, ADR-0019): Pill's remove button,
// SearchBarClearButton, PaginationPrevious and PaginationNext, and
// DataTable's "Clear selection". Callout's own tests are in callout.test.ts;
// here it's checked only in a Dialog that closes with it. happy-dom moves no
// focus on a click, so `press` focuses the control first. The style package's
// pressed-control-focus.test.mjs checks real keys and clicks in Chromium.
import {
  act,
  createElement as h,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Button } from "./button";
import { Callout, CalloutTitle } from "./callout";
import { DataTable } from "./data-table";
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  AutoPagination,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "./pagination";
import { Pill } from "./pill";
import {
  SearchBar,
  SearchBarClearButton,
  SearchBarInput,
  SearchBarInputContainer,
  SearchBarSearchButton,
} from "./search-bar";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Waits for what Radix does on a timer, such as moving focus on close
const settle = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 20)));

// Mounts `children` between a "Before" and an "After" button
async function mount(children: ReactNode) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    await settle();
    container.remove();
  });
  await act(async () =>
    root.render(
      h(
        "div",
        null,
        h("button", null, "Before"),
        children,
        h("button", null, "After"),
      ),
    ),
  );
  await settle();
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// No test logs an error or a warning
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  const logged = [
    ...vi.mocked(console.error).mock.calls,
    ...vi.mocked(console.warn).mock.calls,
  ];
  vi.restoreAllMocks();
  expect(logged).toEqual([]);
});

const nameOf = (element: Element) =>
  element.getAttribute("aria-label") ?? element.textContent;

const named = (name: string) => {
  const element = [
    ...document.querySelectorAll<HTMLElement>("button, input, a"),
  ].find((element) => nameOf(element) === name);
  if (!element) throw new Error(`Nothing is named "${name}"`);
  return element;
};

// The name of the element that has focus
const focused = () =>
  document.activeElement === document.body
    ? "<body>"
    : nameOf(document.activeElement!);

const focus = (name: string) => act(async () => named(name).focus());

// Clicks `name` without giving it focus, as Safari does. Returns the event.
async function pressOnly(name: string) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  await act(async () => void named(name).dispatchEvent(event));
  await settle();
  return event;
}

// Clicks `name` after giving it focus, as a key or most browsers' click does
async function press(name: string) {
  await focus(name);
  return pressOnly(name);
}

describe("Pill", () => {
  type PillProps = ComponentProps<typeof Pill>;

  // Pills A, B and C, each removed by its button. `remove` is called with
  // what removes the pill, and does it at once by default.
  function Pills({
    remove = (now) => now(),
    wrap = (pills) => pills,
    ...props
  }: Omit<PillProps, "ref" | "children"> & {
    remove?: (now: () => void) => void;
    wrap?: (pills: ReactNode[]) => ReactNode;
  }) {
    const [names, setNames] = useState(["A", "B", "C"]);
    return wrap(
      names.map((name) =>
        h(
          Pill,
          {
            key: name,
            closeLabel: `Buang ${name}`,
            onDismiss: () =>
              remove(() => setNames((all) => all.filter((n) => n !== name))),
            ...props,
          },
          props.asChild ? h("span", null, name) : name,
        ),
      ),
    ) as ReactElement;
  }

  test.each([
    ["the next pill's button", "Buang A", "Buang B"],
    ["the next control, after the last pill", "Buang C", "After"],
  ])("removing it moves focus to %s", async (_, pressed, next) => {
    await mount(h(Pills));
    await press(pressed);
    expect(focused()).toBe(next);
  });

  test("with `asChild`, removing it moves focus on too", async () => {
    await mount(h(Pills, { asChild: true }));
    await press("Buang A");
    expect(focused()).toBe("Buang B");
  });

  test("removing it a little later moves focus then", async () => {
    let now = () => {};
    await mount(h(Pills, { remove: (removal) => (now = removal) }));
    await press("Buang A");
    expect(focused()).toBe("Buang A");
    await act(async () => now());
    expect(focused()).toBe("Buang B");
  });

  test("removing the last one with its list moves focus to the next control", async () => {
    await mount(
      h(Pills, {
        wrap: (pills) => (pills.length === 3 ? h("div", null, pills) : null),
      }),
    );
    await press("Buang A");
    expect(focused()).toBe("After");
  });

  test("a pill that stays keeps focus", async () => {
    await mount(h(Pills, { remove: () => {} }));
    await press("Buang A");
    expect(focused()).toBe("Buang A");
  });

  test("an `onDismiss` that moves focus keeps it there", async () => {
    await mount(
      h(Pills, {
        remove: (now) => {
          named("Before").focus();
          now();
        },
      }),
    );
    await press("Buang A");
    expect(focused()).toBe("Before");
  });

  test("a pill removed without a press on its button moves no focus", async () => {
    let hide = () => {};
    const Page = () => {
      const [shown, setShown] = useState(true);
      hide = () => setShown(false);
      return shown ? h(Pill, { onDismiss: () => {} }, "A") : null;
    };
    await mount(h(Page));
    await focus("Close");
    await act(async () => hide());
    expect(focused()).toBe("<body>");
  });
});

// A Dialog that `make` puts its content in, and that `close` closes
function InDialog({ make }: { make: (close: () => void) => ReactNode }) {
  const [open, onOpenChange] = useState(false);
  return h(
    Dialog,
    { open, onOpenChange },
    h(DialogTrigger, null, h(Button, null, "Open")),
    h(
      DialogBody,
      null,
      h(DialogTitle, null, "Title"),
      h(DialogDescription, null, "Description"),
      make(() => onOpenChange(false)),
    ),
  );
}

describe("in a Dialog", () => {
  test("removing a Pill moves focus to the dialog's own control", async () => {
    const Content = () => {
      const [shown, setShown] = useState(true);
      return shown
        ? h(
            Pill,
            { onDismiss: () => setShown(false), closeLabel: "Buang A" },
            "A",
          )
        : null;
    };
    await mount(h(InDialog, { make: () => h(Content) }));
    await press("Open");
    await press("Buang A");
    expect(focused()).toBe("Close");
  });

  // The Dialog returns focus to its opener, so what went with it mustn't
  // move focus to a control on the page first
  test.each([
    [
      "Pill",
      (close: () => void) =>
        h(Pill, { onDismiss: close, closeLabel: "Buang A" }, "A"),
      "Buang A",
    ],
    [
      "Callout",
      (close: () => void) =>
        h(
          Callout,
          { dismissible: true, onDismiss: close, closeLabel: "Tolak" },
          h(CalloutTitle, null, "Title"),
        ),
      "Tolak",
    ],
  ])(
    "a %s whose `onDismiss` closes the dialog leaves focus to the dialog, which returns it to its opener",
    async (_, make, pressed) => {
      await mount(h(InDialog, { make }));
      await press("Open");
      await press(pressed);
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(focused()).toBe("Open");
    },
  );
});

describe("SearchBarClearButton", () => {
  type ClearProps = ComponentProps<typeof SearchBarClearButton>;

  // A SearchBar whose clear button shows only while there's a query, unless
  // `keep`
  function Search({
    keep = false,
    input = true,
    onClick,
  }: {
    keep?: boolean;
    input?: boolean;
    onClick?: ClearProps["onClick"];
  }) {
    const [query, setQuery] = useState("kad");
    return h(
      SearchBar,
      { size: "large" },
      h(
        SearchBarInputContainer,
        null,
        input &&
          h(SearchBarInput, {
            "aria-label": "Cari nama",
            value: query,
            onValueChange: setQuery,
          }),
        (keep || query) &&
          h(SearchBarClearButton, {
            onClick: (event) => {
              onClick?.(event);
              if (!event.defaultPrevented) setQuery("");
            },
          }),
        h(SearchBarSearchButton),
      ),
    );
  }

  test.each([false, true])(
    "moves focus to the bar's input (always rendered: %s)",
    async (keep) => {
      await mount(h(Search, { keep }));
      await press("Clear");
      expect((named("Cari nama") as HTMLInputElement).value).toBe("");
      expect(focused()).toBe("Cari nama");
    },
  );

  test("moves focus there when the press didn't focus the button", async () => {
    await mount(h(Search));
    await pressOnly("Clear");
    expect(focused()).toBe("Cari nama");
  });

  test("moves focus to its own bar's input, with two on the page", async () => {
    await mount([
      h(SearchBar, { key: 1 }, h(SearchBarInput, { "aria-label": "Other" })),
      h(Search, { key: 2 }),
    ]);
    await press("Clear");
    expect(focused()).toBe("Cari nama");
  });

  test("keeps focus when its `onClick` calls `preventDefault()`", async () => {
    await mount(h(Search, { onClick: (event) => event.preventDefault() }));
    await press("Clear");
    expect(focused()).toBe("Clear");
  });

  test("leaves focus where its `onClick` moved it", async () => {
    await mount(h(Search, { onClick: () => named("After").focus() }));
    await press("Clear");
    expect(focused()).toBe("After");
  });

  test("keeps focus in a bar with no input", async () => {
    await mount(h(Search, { keep: true, input: false }));
    await press("Clear");
    expect(focused()).toBe("Clear");
  });
});

// Each part, the page before its end of the range, and the page at its end
describe.each([
  ["PaginationPrevious", PaginationPrevious, 2, 1],
  ["PaginationNext", PaginationNext, 4, 5],
] as const)("%s", (_, Part, before, end) => {
  type PartProps = Record<string, unknown>;

  // The part, named "Go", on page `before` of 5, with the page shown after it
  function Pages({
    start = before,
    props,
    child = "Go",
  }: {
    start?: number;
    props?: PartProps;
    child?: ReactNode;
  }) {
    const [page, onPageChange] = useState<number>(start);
    return h(
      Pagination,
      { count: 50, limit: 10, page, onPageChange },
      h(
        PaginationContent,
        null,
        h(PaginationItem, null, h(Part, props, child)),
        h("output", null, page),
      ),
    );
  }

  const page = () => Number(document.querySelector("output")!.textContent);
  const go = () => named("Go") as HTMLButtonElement;
  const state = () => [go().disabled, go().getAttribute("aria-disabled")];

  const KEPT = [false, "true"];
  const DISABLED = [true, null];

  const children: [string, { props?: PartProps; child?: ReactNode }][] = [
    ["its own button", {}],
    [
      "an `asChild` <button>",
      {
        props: { asChild: true },
        child: h("button", { type: "button" }, "Go"),
      },
    ],
    [
      "an `asChild` MYDS Button",
      { props: { asChild: true }, child: h(Button, null, "Go") },
    ],
  ];

  describe.each(children)("with %s", (_, rendering) => {
    test("keeps focus at its end, as `aria-disabled`, and does nothing there", async () => {
      await mount(h(Pages, rendering));
      await press("Go");
      expect(page()).toBe(end);
      expect(focused()).toBe("Go");
      expect(state()).toEqual(KEPT);
      expect((await press("Go")).defaultPrevented).toBe(true);
      expect(page()).toBe(end);
      expect(focused()).toBe("Go");
    });

    test("is natively disabled once it loses focus", async () => {
      await mount(h(Pages, rendering));
      await press("Go");
      await focus("After");
      expect(state()).toEqual(DISABLED);
    });

    test("is natively disabled at its end when it never had focus", async () => {
      await mount(h(Pages, { ...rendering, start: end }));
      expect(state()).toEqual(DISABLED);
    });
  });

  test("keeps focus while the window loses it", async () => {
    await mount(h(Pages));
    await press("Go");
    // A window that loses focus sends these with `activeElement` unchanged
    await act(async () => {
      go().dispatchEvent(new FocusEvent("blur"));
      go().dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    });
    expect(state()).toEqual(KEPT);
    expect(focused()).toBe("Go");
  });

  test("an `asChild` link stays only `aria-disabled`", async () => {
    await mount(
      h(Pages, {
        props: { asChild: true },
        child: h("a", { href: "#" }, "Go"),
      }),
    );
    await press("Go");
    expect(focused()).toBe("Go");
    expect(go().getAttribute("aria-disabled")).toBe("true");
    await focus("After");
    expect(go().getAttribute("aria-disabled")).toBe("true");
    expect(go().hasAttribute("disabled")).toBe(false);
  });

  test("the author's `disabled` still wins, on the part or on its child", async () => {
    await mount(h(Pages, { props: { disabled: false } }));
    await press("Go");
    expect(page()).toBe(end);
    expect(state()).toEqual([false, null]);
    await unmounts.pop()!();

    await mount(
      h(Pages, {
        props: { asChild: true },
        child: h("button", { type: "button", disabled: false }, "Go"),
      }),
    );
    await press("Go");
    expect(page()).toBe(end);
    expect(state()).toEqual([false, null]);
  });

  test("the author's `aria-disabled` still wins", async () => {
    await mount(h(Pages, { props: { "aria-disabled": "false" } }));
    await press("Go");
    expect(go().getAttribute("aria-disabled")).toBe("false");
  });

  test("the author's `onFocus` and `onBlur` still run, once each", async () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    await mount(h(Pages, { props: { onFocus, onBlur } }));
    await press("Go");
    await focus("After");
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});

test.each(["default", "simple", "full"] as const)(
  "AutoPagination's `%s` type keeps focus on Previous and Next at their ends",
  async (type) => {
    const Page = () => {
      const [page, onPageChange] = useState(2);
      return h(AutoPagination, {
        ...{ type, page, onPageChange, count: 3, limit: 1 },
        ...{ previousLabel: "Sebelum", nextLabel: "Seterusnya" },
      });
    };
    await mount(h(Page));
    await press("Sebelum");
    expect(focused()).toBe("Sebelum");
    await press("Seterusnya");
    await press("Seterusnya");
    expect(focused()).toBe("Seterusnya");
    expect(named("Sebelum").getAttribute("aria-disabled")).toBeNull();
  },
);

describe('DataTable\'s "Clear selection"', () => {
  type Person = { id: string; name: string };
  const people: Person[] = [
    { id: "1", name: "Aminah" },
    { id: "2", name: "Badrul" },
  ];
  const table = () =>
    h(DataTable<Person>, {
      columns: [{ id: "name", accessorKey: "name", header: "Nama" }],
      data: people,
      selection: { id_by: "id", mode: "radio" },
    });
  const radios = () => [
    ...document.querySelectorAll<HTMLInputElement>("input[type=radio]"),
  ];

  test("moves focus to the first row's radio, and selects nothing", async () => {
    await mount(table());
    await act(async () => radios()[1]!.click());
    await press("Clear selection");
    expect(document.activeElement).toBe(radios()[0]);
    expect(radios().map((radio) => radio.checked)).toEqual([false, false]);
  });

  test("moves no focus when it didn't have it", async () => {
    await mount(table());
    await act(async () => radios()[1]!.click());
    await focus("Before");
    await pressOnly("Clear selection");
    expect(focused()).toBe("Before");
  });
});
