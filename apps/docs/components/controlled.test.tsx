// The develop pages' Controlled previews change when a reader uses them (#347)
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  ControlledAlertDialog,
  ControlledCheckbox,
  ControlledDateField,
  ControlledDatePicker,
  ControlledDateRangePicker,
  ControlledDialog,
  ControlledDropdown,
  ControlledInput,
  ControlledTooltip,
} from "./controlled";
import {
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@amerfathullah/myds-react/alert-dialog";
import {
  DialogBody,
  DialogTitle,
  DialogTrigger,
} from "@amerfathullah/myds-react/dialog";
import {
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "@amerfathullah/myds-react/dropdown";
import {
  TooltipContent,
  TooltipTrigger,
} from "@amerfathullah/myds-react/tooltip";

let root: Root;
const render = (element: ReactElement) => act(async () => root.render(element));
const one = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const click = (element: HTMLElement) => act(async () => element.click());
const escape = () =>
  act(async () => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
  });
const type = (value: string) =>
  act(async () => {
    const input = one<HTMLInputElement>("input");
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.spyOn(console, "error").mockImplementation(() => {});
  root = createRoot(document.body.appendChild(document.createElement("div")));
});

// React warns of a `value` with no handler as an error
afterEach(async () => {
  await act(async () => root.unmount());
  const logged = vi.mocked(console.error).mock.calls;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  expect(logged).toEqual([]);
});

test("Input takes what is typed, and the page's id", async () => {
  await render(<ControlledInput id="name" initialValue="Terkawal" />);
  expect(one<HTMLInputElement>("#name").value).toBe("Terkawal");
  await type("Aminah");
  expect(one<HTMLInputElement>("#name").value).toBe("Aminah");
});

test("DateField takes a new date, and the page's id", async () => {
  await render(<ControlledDateField id="date" initialValue="2026-11-19" />);
  expect(one<HTMLInputElement>("#date").value).toBe("2026-11-19");
  await type("2026-11-20");
  expect(one<HTMLInputElement>("#date").value).toBe("2026-11-20");
});

test("Checkbox unticks", async () => {
  await render(<ControlledCheckbox initialChecked />);
  const box = one("[role=checkbox]");
  expect(box.getAttribute("aria-checked")).toBe("true");
  await click(box);
  expect(box.getAttribute("aria-checked")).toBe("false");
});

// Opens the picker's nth button and picks the 20th of the month it shows
const pick20th = async (nth: number) => {
  await click(document.querySelectorAll<HTMLElement>("button")[nth]!);
  const day = [...document.querySelectorAll<HTMLElement>("td button")].find(
    (button) => button.textContent === "20",
  );
  await click(day!);
};

test("DatePicker shows the date picked", async () => {
  await render(<ControlledDatePicker initialValue={new Date(2026, 10, 5)} />);
  expect(one("button").textContent).toContain("05 Nov 2026");
  await pick20th(0);
  expect(one("button").textContent).toContain("20 Nov 2026");
});

test("DateRangePicker shows the date picked", async () => {
  await render(
    <ControlledDateRangePicker
      initialValue={{ from: new Date(2026, 10, 5), to: new Date(2026, 10, 25) }}
    />,
  );
  expect(one("button").textContent).toContain("05 Nov 2026");
  await pick20th(0);
  expect(one("button").textContent).toContain("20 Nov 2026");
});

test("Tooltip starts open and closes", async () => {
  await render(
    <ControlledTooltip initialOpen>
      <TooltipTrigger>?</TooltipTrigger>
      <TooltipContent>Help</TooltipContent>
    </ControlledTooltip>,
  );
  expect(one("[role=tooltip]")).not.toBeNull();
  await escape();
  expect(one("[role=tooltip]")).toBeNull();
});

test.each([
  [
    "AlertDialog",
    "[role=alertdialog]",
    <ControlledAlertDialog key="alert">
      <AlertDialogTrigger>
        <button>Open</button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Saved</AlertDialogTitle>
      </AlertDialogContent>
    </ControlledAlertDialog>,
  ],
  [
    "Dialog",
    "[role=dialog]",
    <ControlledDialog key="dialog">
      <DialogTrigger>
        <button>Open</button>
      </DialogTrigger>
      <DialogBody>
        <DialogTitle>Title</DialogTitle>
      </DialogBody>
    </ControlledDialog>,
  ],
  [
    "Dropdown",
    "[role=menu]",
    <ControlledDropdown key="dropdown">
      <DropdownTrigger asChild>
        <button>Open</button>
      </DropdownTrigger>
      <DropdownContent>
        <DropdownItem>Profile</DropdownItem>
      </DropdownContent>
    </ControlledDropdown>,
  ],
])("%s opens from its trigger and closes", async (_, popup, element) => {
  await render(element);
  expect(one(popup)).toBeNull();
  const trigger = one("button");
  await act(async () => {
    trigger.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0 }),
    );
    trigger.click();
  });
  expect(one(popup)).not.toBeNull();
  await escape();
  expect(one(popup)).toBeNull();
});
