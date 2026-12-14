// @vitest-environment happy-dom
// DialogFooter's `start` draws its children last to first, and its `action`
// after them. Tab, Shift+Tab, screen readers and focus at open follow the DOM,
// so the footer must render its items in the order it draws them, not reverse
// them on screen with a `-reverse` direction or CSS `order` (#302). happy-dom
// has no layout or Tab navigation, so these tests check the DOM order, which
// decides where Tab goes: no footer control sets a positive `tabindex`.
import {
  act,
  createElement,
  Fragment,
  type ReactElement,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogTitle,
} from "./alert-dialog";
import { Button } from "./button";
import { Dialog, DialogBody, DialogFooter, DialogTitle } from "./dialog";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

type Align = "start" | "end" | "full";

// The docs' Alignment example's children: "Secondary Action", then
// "Primary Action"
const docsChildren = () => [
  createElement(
    Button,
    { key: "secondary", variant: "default-outline" },
    "Secondary Action",
  ),
  createElement(
    Button,
    { key: "primary", variant: "primary-fill" },
    "Primary Action",
  ),
];

const tertiary = () =>
  createElement(Button, { variant: "primary-ghost" }, "Tertiary");

interface Footer {
  align: Align;
  action?: ReactNode;
  children?: ReactNode;
}

// A Dialog that mounts open, with a title, which Radix requires, and a
// footer with the docs' children unless `children` is given
const dialog = ({ align, action, children = docsChildren() }: Footer) =>
  createElement(
    Dialog,
    { defaultOpen: true },
    createElement(
      DialogBody,
      null,
      createElement(DialogTitle, null, "Title"),
      createElement(DialogFooter, { border: true, align, action }, children),
    ),
  );

// The same as an AlertDialog, whose footer is AlertDialogAction
const alertDialog = ({ align, action, children = docsChildren() }: Footer) =>
  createElement(
    AlertDialog,
    { defaultOpen: true, variant: "danger" },
    createElement(
      AlertDialogContent,
      null,
      createElement(AlertDialogTitle, null, "Title"),
      createElement(AlertDialogAction, { align, action }, children),
    ),
  );

const unmounts: (() => Promise<void>)[] = [];

// Waits for what Radix does on a timer, such as focusing at open
const settle = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 20)));

// Mounts `element` in a container on the page, as an app would, and returns
// a function that renders another element in its place. The dialog's content
// portals into `<body>`, outside the container.
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  const render = async (next: ReactElement) => {
    await act(async () => root.render(next));
    await settle();
  };
  await render(element);
  expect(open()).not.toBeNull();
  return render;
}

// The open dialog: a Dialog's `dialog` or an AlertDialog's `alertdialog`
const open = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]');

// The footer's buttons in DOM order, which Tab and screen readers follow;
// the close cross, which DialogBody renders after the footer, is left out
const footerButtons = () =>
  [...open()!.querySelectorAll("button")]
    .map((button) => button.textContent)
    .filter((name) => name !== "Close");

// Whether a box in the dialog reverses its flex direction or reorders its
// items, which would draw them in another order than the DOM's
const reordered = () =>
  [...open()!.querySelectorAll("div")].some((div) =>
    /(^|\s)(\S*:)?(flex-(row|col)-reverse|order-\S+)(\s|$)/.test(div.className),
  );

const buttonNamed = (name: string) =>
  [...open()!.querySelectorAll("button")].find(
    (button) => button.textContent === name,
  )!;

// The order each `align` draws the docs' children in, from the left, or from
// the top below `sm:`: `start` draws them last to first
const shown = {
  start: ["Primary Action", "Secondary Action"],
  end: ["Secondary Action", "Primary Action"],
  full: ["Secondary Action", "Primary Action"],
} as const;

// With an `action`, which `start` draws after the children, at the far right
// or the bottom, and `end` and `full` before them
const shownWithAction = {
  start: [...shown.start, "Tertiary"],
  end: ["Tertiary", ...shown.end],
  full: ["Tertiary", ...shown.full],
} as const;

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
  expect(document.body.innerHTML).toBe("");
});

/*========================================================================================================================*/

describe.each([
  ["DialogFooter", dialog],
  ["AlertDialogAction", alertDialog],
] as const)("%s", (_, build) => {
  describe.each(["start", "end", "full"] as const)(
    'with align="%s"',
    (align) => {
      test("renders its children in the order it shows them", async () => {
        await mount(build({ align }));
        expect(footerButtons()).toEqual(shown[align]);
        expect(reordered()).toBe(false);
      });

      test("renders its `action` where it shows it", async () => {
        await mount(build({ align, action: tertiary() }));
        expect(footerButtons()).toEqual(shownWithAction[align]);
        expect(reordered()).toBe(false);
        expect(document.activeElement).toBe(
          buttonNamed(shownWithAction[align][0]),
        );
      });

      test("shows children in a Fragment as it shows them unwrapped", async () => {
        await mount(
          build({
            align,
            children: createElement(Fragment, null, docsChildren()),
          }),
        );
        expect(footerButtons()).toEqual(shown[align]);
        expect(reordered()).toBe(false);
      });

      test("opens with focus on the first action it shows", async () => {
        await mount(build({ align }));
        expect(document.activeElement).toBe(buttonNamed(shown[align][0]));
      });
    },
  );
});

describe('DialogFooter with align="start"', () => {
  // JSX `Step {2} of 3` is three children: the browser draws a run of text as
  // one box, so the footer keeps the run's order
  test("keeps a run of text in its order", async () => {
    await mount(dialog({ align: "start", children: ["Step ", 2, " of 3"] }));
    const footer = buttonNamed("Close").previousElementSibling!;
    expect(footer.textContent).toBe("Step 2 of 3");
  });

  test("keeps a run of text in its order beside a button", async () => {
    await mount(
      dialog({
        align: "start",
        children: [
          "Step ",
          2,
          " of 3",
          createElement(Button, { key: "next" }, "Next"),
        ],
      }),
    );
    const footer = buttonNamed("Close").previousElementSibling!;
    expect(footer.textContent).toBe("NextStep 2 of 3");
  });
});

describe("Changing `align` while the dialog is open", () => {
  test.each(["Secondary Action", "Primary Action"])(
    "keeps %s focused",
    async (name) => {
      const render = await mount(dialog({ align: "start" }));
      await act(async () => buttonNamed(name).focus());
      for (const align of ["end", "start", "full", "start"] as const) {
        await render(dialog({ align }));
        expect(document.activeElement).toBe(buttonNamed(name));
      }
    },
  );

  test("keeps a checkbox in `action` checked", async () => {
    const action = () =>
      createElement("input", { type: "checkbox", "aria-label": "Remember" });
    const render = await mount(dialog({ align: "end", action: action() }));
    const checkbox = open()!.querySelector("input")!;
    await act(async () => checkbox.click());
    expect(checkbox.checked).toBe(true);
    for (const align of ["start", "end", "start"] as const) {
      await render(dialog({ align, action: action() }));
      expect(open()!.querySelector("input")).toBe(checkbox);
      expect(checkbox.checked).toBe(true);
    }
  });
});

// What the AlertDialog docs show for a destructive dialog: to open on the
// safer action rather than the first one drawn, AlertDialogContent's
// `onOpenAutoFocus` calls `preventDefault()` and focuses it
test("AlertDialogContent's `onOpenAutoFocus` can open on the safer action", async () => {
  await mount(
    createElement(
      AlertDialog,
      { defaultOpen: true, variant: "danger" },
      createElement(
        AlertDialogContent,
        {
          onOpenAutoFocus: (event: Event) => {
            event.preventDefault();
            buttonNamed("Secondary Action").focus();
          },
        },
        createElement(AlertDialogTitle, null, "Title"),
        createElement(AlertDialogAction, { align: "start" }, docsChildren()),
      ),
    ),
  );
  expect(footerButtons()).toEqual(shown.start);
  expect(document.activeElement).toBe(buttonNamed("Secondary Action"));
});
