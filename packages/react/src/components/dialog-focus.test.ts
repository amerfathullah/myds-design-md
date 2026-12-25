// @vitest-environment happy-dom
//
// Where focus goes when a Dialog or an AlertDialog closes (#371): to what
// opened it, else, when that's gone, to its place (ADR-0019). happy-dom's
// click doesn't focus the button, as Safari's doesn't, so `open` focuses it
// only where it says so. The style package's dialog-focus.test.mjs checks
// real mouse and keyboard input, scrolling, and presses on the overlay
// (#492), in Chromium.
import {
  act,
  createElement as h,
  StrictMode,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";
import { Button } from "./button";
import {
  Dialog,
  DialogBody,
  DialogClose,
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

// Mounts `children` between a "Before" and an "After" button
async function mount(children: ReactNode, strict = false) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    await settle();
    container.remove();
  });
  const page = h(
    "div",
    null,
    h("button", null, "Before"),
    children,
    h("button", null, "After"),
  );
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

const named = (name: string) => {
  const element = [
    ...document.querySelectorAll<HTMLElement>("button, input, [role=menuitem]"),
  ].find(
    (element) =>
      (element.getAttribute("aria-label") ?? element.textContent) === name,
  );
  if (!element) throw new Error(`Nothing is named "${name}"`);
  return element;
};

// The name of the element that has focus
const focused = () => {
  const active = document.activeElement!;
  return active === document.body
    ? "<body>"
    : (active.getAttribute("aria-label") ?? active.textContent);
};

const dialogs = () =>
  document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length;

// Clicks `name`, after giving it focus as most browsers do, unless
// `focusless`
async function press(name: string, focusless = false) {
  const element = named(name);
  if (!focusless) act(() => element.focus());
  await act(
    async () =>
      void element.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      ),
  );
  await settle();
}

async function key(name: string) {
  await act(
    async () =>
      void document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: name,
          bubbles: true,
          cancelable: true,
        }),
      ),
  );
  await settle();
}

type RootProps = Omit<ComponentProps<typeof Dialog>, "children">;
type BodyProps = Omit<ComponentProps<typeof DialogBody>, "children">;

const trigger = (name: string) =>
  h(DialogTrigger, { key: name }, h(Button, null, name));

const body = (children?: ReactNode, props?: BodyProps) =>
  h(
    DialogBody,
    props,
    h(DialogTitle, null, "Title"),
    h(DialogDescription, null, "Description"),
    children,
    h(DialogClose, null, h(Button, null, "Cancel")),
  );

const dialog = (
  triggers: string[],
  {
    root,
    props,
    children,
  }: Partial<{
    root: RootProps;
    props: BodyProps;
    children: ReactNode;
  }> = {},
) => h(Dialog, root, triggers.map(trigger), body(children, props));

const OPENERS = ["Open 1", "Open 2", "Open 3"];

const three: Record<string, () => ReactElement> = {
  Dialog: () => dialog(OPENERS),
  AlertDialog: () =>
    h(
      AlertDialog,
      { variant: "danger" },
      OPENERS.map((name) =>
        h(AlertDialogTrigger, { key: name }, h(Button, null, name)),
      ),
      h(
        AlertDialogContent,
        null,
        h(AlertDialogTitle, null, "Title"),
        h(AlertDialogDescription, null, "Description"),
        h(DialogClose, null, h(Button, null, "Cancel")),
      ),
    ),
};

describe.each(Object.entries(three))("a %s with three triggers", (_, make) => {
  test.each(OPENERS)("returns focus to %s, which opened it", async (name) => {
    await mount(make());
    await press(name);
    expect(dialogs()).toBe(1);
    await key("Escape");
    expect(dialogs()).toBe(0);
    expect(focused()).toBe(name);
  });
});

describe("a Dialog returns focus to the trigger pressed", () => {
  test("when the press didn't focus it", async () => {
    await mount(dialog(OPENERS));
    act(() => named("Before").focus());
    await press("Open 1", true);
    await key("Escape");
    expect(focused()).toBe("Open 1");
  });

  test("when a DialogClose closes it", async () => {
    await mount(dialog(OPENERS));
    await press("Open 2");
    await press("Cancel");
    expect(focused()).toBe("Open 2");
  });

  test("each time, whichever opened it before", async () => {
    await mount(dialog(OPENERS));
    for (const name of ["Open 2", "Open 1", "Open 3", "Open 1"]) {
      await press(name);
      await key("Escape");
      expect(focused()).toBe(name);
    }
  });

  test.each([false, true])(
    "when a field inside has `autoFocus` (StrictMode: %s)",
    async (strict) => {
      await mount(
        dialog(OPENERS, {
          children: h("input", { "aria-label": "Field", autoFocus: true }),
        }),
        strict,
      );
      await press("Open 1");
      expect(focused()).toBe("Field");
      await key("Escape");
      expect(focused()).toBe("Open 1");
    },
  );

  test("when `onOpenAutoFocus` moves focus", async () => {
    const onOpenAutoFocus = vi.fn((event: Event) => {
      event.preventDefault();
      named("Cancel").focus();
    });
    await mount(dialog(OPENERS, { props: { onOpenAutoFocus } }));
    await press("Open 1");
    expect(focused()).toBe("Cancel");
    await key("Escape");
    expect(focused()).toBe("Open 1");
  });

  test("when it's the only one", async () => {
    await mount(dialog(["Open"]));
    await press("Open", true);
    await key("Escape");
    expect(focused()).toBe("Open");
  });

  test("in nested dialogs, each to its own", async () => {
    await mount(
      dialog(["Outer 1", "Outer 2"], {
        children: dialog(["Inner 1", "Inner 2"]),
      }),
    );
    await press("Outer 1");
    await press("Inner 1");
    expect(dialogs()).toBe(2);
    await key("Escape");
    expect(focused()).toBe("Inner 1");
    await key("Escape");
    expect(focused()).toBe("Outer 1");
  });
});

// A dialog that opens and closes with `open`, and a list of rows whose
// openers `make` renders. "Confirm" closes the dialog and deletes the row.
function Rows({
  make,
}: {
  make: (row: string, open: () => void) => ReactElement;
}) {
  const [rows, setRows] = useState(["1", "2"]);
  const [row, setRow] = useState<string>();
  const close = () => setRow(undefined);
  return h(
    "div",
    null,
    rows.map((name) => make(name, () => setRow(name))),
    h(
      Dialog,
      { open: row !== undefined, onOpenChange: (open) => !open && close() },
      body(
        h(
          Button,
          {
            onClick: () => {
              setRows(rows.filter((name) => name !== row));
              close();
            },
          },
          "Confirm",
        ),
      ),
    ),
  );
}

const buttons = h(Rows, {
  make: (row, open) => h(Button, { key: row, onClick: open }, `Delete ${row}`),
});

const menus = h(Rows, {
  make: (row, open) =>
    h(
      Dropdown,
      { key: row, defaultOpen: row === "1" },
      h(DropdownTrigger, { asChild: true }, h(Button, null, `Menu ${row}`)),
      h(DropdownContent, null, h(DropdownItem, { onSelect: open }, "Delete")),
    ),
});

describe("a Dialog opened by setting `open`", () => {
  test("returns focus to the button that set it", async () => {
    await mount(buttons);
    await press("Delete 1");
    await key("Escape");
    expect(focused()).toBe("Delete 1");
  });

  test("returns focus to that button, not to a DialogTrigger", async () => {
    const Page = () => {
      const [open, onOpenChange] = useState(false);
      return h(
        "div",
        null,
        h("button", { onClick: () => onOpenChange(true) }, "Set open"),
        dialog(OPENERS, { root: { open, onOpenChange } }),
      );
    };
    await mount(h(Page));
    await press("Set open");
    await key("Escape");
    expect(focused()).toBe("Set open");
  });

  test("moves focus to the next control when the button has gone", async () => {
    await mount(buttons);
    await press("Delete 1");
    await press("Confirm");
    expect(focused()).toBe("Delete 2");
    await press("Delete 2");
    await press("Confirm");
    expect(focused()).toBe("After");
  });

  test("from a Dropdown item, returns focus to the Dropdown's trigger", async () => {
    await mount(menus);
    await press("Delete");
    expect(document.querySelector('[role="menu"]')).toBeNull();
    await key("Escape");
    expect(focused()).toBe("Menu 1");
  });

  test("from a Dropdown item whose row it deletes, moves focus to the next control", async () => {
    await mount(menus);
    await press("Delete");
    await press("Confirm");
    expect(focused()).toBe("Menu 2");
  });
});

test("a Dialog that goes with its trigger moves focus to the next control", async () => {
  const Page = () => {
    const [rows, setRows] = useState(["1", "2"]);
    return rows.map((row) =>
      h(
        Dialog,
        { key: row },
        trigger(`Delete ${row}`),
        body(
          h(
            Button,
            { onClick: () => setRows(rows.filter((name) => name !== row)) },
            "Confirm",
          ),
        ),
      ),
    );
  };
  await mount(h(Page));
  await press("Delete 1");
  await press("Confirm");
  expect(focused()).toBe("Delete 2");
});

test("nested Dialogs that close together return focus to the outer one's opener", async () => {
  const Page = () => {
    const [outer, setOuter] = useState(false);
    const [inner, setInner] = useState(false);
    const close = () => {
      setInner(false);
      setOuter(false);
    };
    return h(
      Dialog,
      { open: outer, onOpenChange: setOuter },
      ["Edit 1", "Edit 2"].map(trigger),
      body(
        h(
          Dialog,
          { open: inner, onOpenChange: setInner },
          trigger("Discard"),
          body(h(Button, { onClick: close }, "Confirm")),
        ),
      ),
    );
  };
  await mount(h(Page));
  await press("Edit 1");
  await press("Discard");
  expect(dialogs()).toBe(2);
  await press("Confirm");
  expect(dialogs()).toBe(0);
  expect(focused()).toBe("Edit 1");
});

describe("focus stays where it was put", () => {
  test.each([true, false])(
    "by an `onCloseAutoFocus` that focuses another control (calling `preventDefault()`: %s)",
    async (prevent) => {
      const onCloseAutoFocus = vi.fn((event: Event) => {
        if (prevent) event.preventDefault();
        named("After").focus();
      });
      await mount(dialog(OPENERS, { props: { onCloseAutoFocus } }));
      await press("Open 1");
      await key("Escape");
      expect(onCloseAutoFocus).toHaveBeenCalledTimes(1);
      expect(focused()).toBe("After");
    },
  );

  test("on `<body>`, by an `onCloseAutoFocus` that only calls `preventDefault()`", async () => {
    const onCloseAutoFocus = (event: Event) => event.preventDefault();
    await mount(dialog(OPENERS, { props: { onCloseAutoFocus } }));
    await press("Open 1");
    await key("Escape");
    expect(focused()).toBe("<body>");
  });

  test("on a control outside a `modal={false}` Dialog", async () => {
    await mount(dialog(OPENERS, { root: { modal: false } }));
    await press("Open 1");
    act(() => named("After").focus());
    await settle();
    expect(dialogs()).toBe(0);
    expect(focused()).toBe("After");
  });
});

describe("DialogTrigger", () => {
  test("calls its child's `onClick`, then its own, and opens", async () => {
    const calls: string[] = [];
    await mount(
      h(
        Dialog,
        null,
        h(
          DialogTrigger,
          { onClick: () => void calls.push("trigger") },
          h(Button, { onClick: () => void calls.push("child") }, "Open"),
        ),
        body(),
      ),
    );
    await press("Open");
    expect(calls).toEqual(["child", "trigger"]);
    expect(dialogs()).toBe(1);
  });

  test("neither opens nor takes focus when its `onClick` calls `preventDefault()`", async () => {
    await mount(
      h(
        Dialog,
        null,
        h(
          DialogTrigger,
          { onClick: (event) => event.preventDefault() },
          h(Button, null, "Open"),
        ),
        body(),
      ),
    );
    act(() => named("Before").focus());
    await press("Open", true);
    expect(dialogs()).toBe(0);
    expect(focused()).toBe("Before");
  });
});
