// @vitest-environment happy-dom
//
// AlertDialog is an alertdialog, Dialog is a dialog (ADR-0017): an opened
// AlertDialogContent renders `role="alertdialog"` for every Variant, named by
// its title and described by its description, and a `role` the author passes
// replaces it. Dialog's DialogBody keeps Radix's `role="dialog"`.
import {
  act,
  createElement,
  type ComponentProps,
  type ReactElement,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogClose,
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

type Variant = ComponentProps<typeof AlertDialog>["variant"];
type ContentProps = Omit<ComponentProps<typeof AlertDialogContent>, "children">;

// An AlertDialog composed as the docs compose one: a trigger, a title, a
// description unless `withDescription` is false, and Cancel and Delete in
// AlertDialogAction. A paragraph with the id "note" is beside it, for an
// author's `aria-describedby` to point at.
const alertDialog = (
  variant: Variant,
  content: ContentProps = {},
  withDescription = true,
) =>
  createElement(
    "div",
    null,
    createElement("p", { id: "note" }, "Shared with your team."),
    createElement(
      AlertDialog,
      { variant },
      createElement(
        AlertDialogTrigger,
        null,
        createElement(Button, { variant: "primary-fill" }, "Delete"),
      ),
      createElement(
        AlertDialogContent,
        content,
        createElement(AlertDialogTitle, null, "Delete the file?"),
        withDescription &&
          createElement(AlertDialogDescription, null, "You can't undo this."),
        createElement(
          AlertDialogAction,
          null,
          createElement(
            AlertDialogClose,
            null,
            createElement(Button, { variant: "default-outline" }, "Cancel"),
          ),
          createElement(
            AlertDialogClose,
            null,
            createElement(Button, { variant: "danger-fill" }, "Delete"),
          ),
        ),
      ),
    ),
  );

// A Dialog composed as the docs compose one, with a trigger, a header
// holding its title and description, and a Cancel button in its footer
const dialog = () =>
  createElement(
    Dialog,
    null,
    createElement(
      DialogTrigger,
      null,
      createElement(Button, { variant: "primary-fill" }, "Save"),
    ),
    createElement(
      DialogBody,
      null,
      createElement(
        DialogHeader,
        null,
        createElement(DialogTitle, null, "Save the draft?"),
        createElement(DialogDescription, null, "You can edit it later."),
      ),
      createElement(
        DialogFooter,
        null,
        createElement(
          DialogClose,
          null,
          createElement(Button, { variant: "default-outline" }, "Cancel"),
        ),
      ),
    ),
  );

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would, opens it
// with a click on its trigger, and returns the dialog's content: the element
// the trigger's `aria-controls` names, which portals into `<body>`, outside
// the container
async function open(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(element));
  const trigger = container.querySelector("button")!;
  await act(async () => trigger.click());
  return document.getElementById(trigger.getAttribute("aria-controls")!)!;
}

// The text of the elements that `ids`, an `aria-labelledby` or
// `aria-describedby` value, names
const textOf = (ids: string | null) =>
  (ids ?? "")
    .split(" ")
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// No test logs an error or a warning, and each leaves the page empty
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

describe.each([
  undefined,
  "default",
  "info",
  "success",
  "warning",
  "danger",
] as const)("AlertDialog with `variant` %s", (variant) => {
  test("opens as an alertdialog named by its title and described by its description", async () => {
    const element = await open(alertDialog(variant));
    expect(element.getAttribute("role")).toBe("alertdialog");
    expect(textOf(element.getAttribute("aria-labelledby"))).toBe(
      "Delete the file?",
    );
    expect(textOf(element.getAttribute("aria-describedby"))).toBe(
      "You can't undo this.",
    );
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});

describe("AlertDialogContent", () => {
  test("without a description, is still an alertdialog, with no `aria-describedby`", async () => {
    const withoutDescription = false;
    const element = await open(alertDialog("danger", {}, withoutDescription));
    expect(element.getAttribute("role")).toBe("alertdialog");
    expect(element.hasAttribute("aria-describedby")).toBe(false);
  });

  test('takes the `role` the author passes, e.g. `role="dialog"` for a form', async () => {
    const element = await open(alertDialog("info", { role: "dialog" }));
    expect(element.getAttribute("role")).toBe("dialog");
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
  });

  test("adds the author's `aria-describedby` to its description's", async () => {
    const element = await open(
      alertDialog("danger", { "aria-describedby": "note" }),
    );
    const ids = element.getAttribute("aria-describedby")!.split(" ");
    expect(ids).toHaveLength(2);
    expect(ids[0]).toBe("note");
    expect(textOf(ids[1]!)).toBe("You can't undo this.");
  });
});

test("Dialog's DialogBody stays a dialog", async () => {
  const element = await open(dialog());
  expect(element.getAttribute("role")).toBe("dialog");
  expect(document.querySelector('[role="alertdialog"]')).toBeNull();
});
