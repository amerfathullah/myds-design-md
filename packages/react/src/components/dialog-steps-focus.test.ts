// @vitest-environment happy-dom
//
// Where focus goes when a dialog closes whose opener was in another dialog or
// popover that has gone (#537): to what opened that one, and so on outwards
// (ADR-0019). dialog-focus.test.ts covers an opener on the page, and the style
// package's dialog-focus.test.mjs checks real input and animations in
// Chromium. dialog-opener.dist.test.ts checks dialogs from separate copies of
// the library.
import * as PopoverPrimitive from "@radix-ui/react-popover";
import {
  act,
  createElement as h,
  Fragment,
  StrictMode,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "./alert-dialog";
import { Button } from "./button";
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "./dropdown";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Waits for what Radix does on a timer, such as moving focus on close
const settle = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 20)));

async function mount(children: ReactNode, strict = false) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    await settle();
    container.remove();
  });
  const page = h(Fragment, null, children, button("After"));
  await act(async () => root.render(strict ? h(StrictMode, null, page) : page));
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

const button = (name: string, onClick?: () => void) =>
  h(Button, { key: name, onClick }, name);

const body = (children?: ReactNode, onCloseAutoFocus?: (e: Event) => void) =>
  h(
    DialogBody,
    { onCloseAutoFocus },
    h(DialogTitle, null, "Title"),
    h(DialogDescription, null, "Description"),
    children,
  );

async function press(name: string) {
  const element = [
    ...document.querySelectorAll<HTMLElement>("button, [role=menuitem]"),
  ].find((element) => element.textContent === name);
  if (!element) throw new Error(`Nothing is named "${name}"`);
  act(() => element.focus());
  await act(async () => element.click());
  await settle();
}

async function escape() {
  await act(
    async () =>
      void document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      ),
  );
  await settle();
}

// The name of the element that has focus
const focused = () =>
  document.activeElement === document.body
    ? "<body>"
    : document.activeElement!.textContent;

const dialogs = () =>
  document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length;

// The ways an author renders a flow's steps, each a dialog:
// - `closed`: each step has a Dialog of its own, which closes;
// - `removed`: only the current step's Dialog is rendered;
// - `keyed`: one Dialog, whose `key` is the step;
// - `first removed`: the first is removed, and the second was on the page.
const ways = ["closed", "removed", "keyed", "first removed"] as const;

// "Start" opens step 1 of `count`, "Next" and "Back" move between them, and
// Escape closes the step. "Start" goes as step 2 opens if `startGoes`.
let setStep: (step: number) => void;
function Flow({
  way = "closed",
  count = 2,
  startGoes = false,
  onCloseAutoFocus,
}: {
  way?: (typeof ways)[number];
  count?: number;
  startGoes?: boolean;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const [step, set] = useState(0);
  const [started, setStarted] = useState(false);
  setStep = set;
  const go = (to: number) => () => {
    set(to);
    if (to > 1) setStarted(true);
  };
  const stepBody = (n: number) =>
    body(
      [
        n > 1 && button("Back", go(n - 1)),
        n < count && button("Next", go(n + 1)),
      ],
      n === count ? onCloseAutoFocus : undefined,
    );
  const make = (n: number) =>
    h(
      Dialog,
      { key: n, open: step === n, onOpenChange: (open) => !open && set(0) },
      stepBody(n),
    );
  const steps = Array.from({ length: count }, (_, i) => i + 1);
  return h(
    Fragment,
    null,
    !(startGoes && started) && button("Start", go(1)),
    button("Other"),
    way === "keyed"
      ? step > 0 && make(step)
      : steps
          .filter(
            (n) =>
              way === "closed" ||
              n === step ||
              (way === "first removed" && n > 1),
          )
          .map(make),
  );
}

describe.each(ways)("a flow of dialogs, %s", (way) => {
  test.each([false, true])(
    "returns focus to what started it (StrictMode: %s)",
    async (strict) => {
      await mount(h(Flow, { way }), strict);
      await press("Start");
      await press("Next");
      expect(dialogs()).toBe(1);
      await escape();
      expect(dialogs()).toBe(0);
      expect(focused()).toBe("Start");
    },
  );

  test("returns focus to it after three steps", async () => {
    await mount(h(Flow, { way, count: 3 }));
    await press("Start");
    await press("Next");
    await press("Next");
    await escape();
    expect(focused()).toBe("Start");
  });

  test("returns focus to it after going back, and forward again", async () => {
    await mount(h(Flow, { way }));
    await press("Start");
    await press("Next");
    await press("Back");
    await escape();
    expect(focused()).toBe("Start");
    await press("Start");
    for (let i = 0; i < 5; i++) {
      await press("Next");
      await press("Back");
    }
    await press("Next");
    await escape();
    expect(focused()).toBe("Start");
  });

  test("moves focus to its place when it has gone", async () => {
    await mount(h(Flow, { way, startGoes: true }));
    await press("Start");
    await press("Next");
    await escape();
    expect(focused()).toBe("Other");
  });
});

test("focus an `onCloseAutoFocus` moves stays, at the end of a flow", async () => {
  const onCloseAutoFocus = () =>
    [...document.querySelectorAll("button")]
      .find((element) => element.textContent === "After")!
      .focus();
  await mount(h(Flow, { onCloseAutoFocus }));
  await press("Start");
  await press("Next");
  await escape();
  expect(focused()).toBe("After");
});

test("from a DialogTrigger, or a Dropdown item, to an AlertDialog", async () => {
  const Page = () => {
    const [first, setFirst] = useState(false);
    const [second, setSecond] = useState(false);
    return h(
      Fragment,
      null,
      h(
        Dropdown,
        { defaultOpen: true },
        h(DropdownTrigger, { asChild: true }, h(Button, null, "Menu")),
        h(
          DropdownContent,
          null,
          h(DropdownItem, { onSelect: () => setFirst(true) }, "Item"),
        ),
      ),
      h(
        Dialog,
        { open: first, onOpenChange: setFirst },
        h(DialogTrigger, null, h(Button, null, "Start")),
        body(
          button("Next", () => {
            setFirst(false);
            setSecond(true);
          }),
        ),
      ),
      h(
        AlertDialog,
        { open: second, onOpenChange: setSecond },
        h(
          AlertDialogContent,
          null,
          h(AlertDialogTitle, null, "Title"),
          h(AlertDialogDescription, null, "Description"),
          button("Done", () => setSecond(false)),
        ),
      ),
    );
  };
  await mount(h(Page));
  await press("Item");
  await press("Next");
  await press("Done");
  expect(focused()).toBe("Menu");
  await press("Start");
  await press("Next");
  await press("Done");
  expect(focused()).toBe("Start");
});

// Radix's own Popover: the library's is internal, and holds only calendars
test.each([true, false])(
  "from an app's popover, returns focus to its trigger (the app closes it: %s)",
  async (closes) => {
    const Page = () => {
      const [popover, setPopover] = useState(false);
      const [open, setOpen] = useState(false);
      return h(
        Fragment,
        null,
        h(
          PopoverPrimitive.Root,
          { open: popover, onOpenChange: setPopover },
          h(PopoverPrimitive.Trigger, { asChild: true }, button("Start")),
          h(
            PopoverPrimitive.Portal,
            null,
            h(
              PopoverPrimitive.Content,
              null,
              button("Next", () => {
                if (closes) setPopover(false);
                setOpen(true);
              }),
            ),
          ),
        ),
        h(Dialog, { open, onOpenChange: setOpen }, body()),
      );
    };
    await mount(h(Page));
    await press("Start");
    await press("Next");
    expect(dialogs()).toBe(1);
    await escape();
    expect(focused()).toBe("Start");
  },
);

describe("nested dialogs", () => {
  // "Next" opens the inner dialog from the outer one. "Close outer" closes
  // both, as the inner one goes with the outer one's content.
  const Page = ({ outerFocus }: { outerFocus?: (event: Event) => void }) => {
    const [open, setOpen] = useState(false);
    return h(
      Dialog,
      { open, onOpenChange: setOpen },
      h(DialogTrigger, null, h(Button, null, "Start")),
      body(
        h(
          Dialog,
          null,
          h(DialogTrigger, null, h(Button, null, "Next")),
          body(button("Close outer", () => setOpen(false))),
        ),
        outerFocus,
      ),
    );
  };

  test("return focus one at a time", async () => {
    await mount(h(Page));
    await press("Start");
    await press("Next");
    expect(dialogs()).toBe(2);
    await escape();
    expect(focused()).toBe("Next");
    await escape();
    expect(focused()).toBe("Start");
  });

  test("that close together leave focus to the outer one", async () => {
    const outerFocus = vi.fn((event: Event) => {
      expect(focused()).toBe("<body>");
      event.preventDefault();
    });
    await mount(h(Page, { outerFocus }));
    await press("Start");
    await press("Next");
    await press("Close outer");
    expect(outerFocus).toHaveBeenCalledTimes(1);
    expect(focused()).toBe("<body>");
  });
});

test("a dialog opened later, with nothing focused, doesn't take an earlier flow's opener", async () => {
  await mount(h(Flow));
  await press("Start");
  await press("Next");
  await escape();
  expect(focused()).toBe("Start");
  act(() => (document.activeElement as HTMLElement).blur());
  // As a timer or a message from the server would open it
  await act(async () => setStep(2));
  await settle();
  expect(dialogs()).toBe(1);
  await escape();
  expect(focused()).toBe("<body>");
});
