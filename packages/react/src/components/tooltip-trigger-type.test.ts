// @vitest-environment happy-dom
//
// TooltipTrigger's own button is `type="button"` (#306), so a tooltip trigger
// inside a form submits nothing when activated, and is never the form's
// default button. That covers the triggers the library renders itself:
// TableTooltip's, and the one DataTable puts in a header with
// `meta.tooltip`. An author's `type` still wins, on TooltipTrigger and on
// TableTooltip, and with `asChild` the child keeps its own. happy-dom doesn't
// implement Enter's implicit submission, so these check the `type` and a
// click.
import { act, createElement, type FormEvent, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { DataTable } from "./data-table";
import { TableTooltip } from "./table";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would, and returns
// the container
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

beforeEach(() => {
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
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

// The button in `within` whose accessible name is `name`
function buttonNamed(within: ParentNode, name: string) {
  const button = [...within.querySelectorAll("button")].find(
    (element) => computeAccessibleName(element) === name,
  );
  if (!button) throw new Error(`No button is named "${name}"`);
  return button;
}

async function click(element: HTMLElement) {
  await act(async () => element.click());
}

// A bare tooltip, whose trigger gets `triggerProps`
const bareTooltip = (
  name: string,
  triggerProps: Record<string, unknown> = {},
) =>
  createElement(
    Tooltip,
    { key: name },
    createElement(TooltipTrigger, { "aria-label": name, ...triggerProps }, "?"),
    createElement(TooltipContent, null, "Maklumat lanjut"),
  );

type Person = { id: string; age: number };

// A form holding `children`, then a submit button, "Hantar". The form records
// each submit by its submitter's name, or null with no submitter, and
// cancels it.
async function form(...children: ReactElement[]) {
  const submits: (string | null)[] = [];
  const page = await mount(
    createElement(
      "form",
      {
        onSubmit: (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          const { submitter } = event.nativeEvent as SubmitEvent;
          submits.push(submitter ? computeAccessibleName(submitter) : null);
        },
      },
      ...children,
      createElement("button", { key: "submit", type: "submit" }, "Hantar"),
    ),
  );
  return { page, submits };
}

// The three kinds of tooltip trigger, each named, in one form
const triggers = () =>
  form(
    bareTooltip("Maklumat"),
    createElement(
      TableTooltip,
      { key: "table-tooltip", "aria-label": "Maklumat jadual" },
      "Maklumat lanjut",
    ),
    createElement(DataTable<Person>, {
      key: "data-table",
      columns: [
        {
          id: "age",
          header: "Umur",
          accessorKey: "age",
          meta: { tooltip: "Umur dalam tahun", tooltipLabel: "Maklumat umur" },
        },
      ],
      data: [{ id: "a", age: 41 }],
    }),
  );

const names = ["Maklumat", "Maklumat jadual", "Maklumat umur"];

describe("A tooltip trigger inside a form", () => {
  test('is `type="button"`: a bare TooltipTrigger, TableTooltip and a DataTable header', async () => {
    const { page } = await triggers();
    expect(
      names.map((name) => {
        const button = buttonNamed(page, name);
        return {
          name,
          attribute: button.getAttribute("type"),
          property: button.type,
        };
      }),
    ).toEqual(
      names.map((name) => ({ name, attribute: "button", property: "button" })),
    );
  });

  test("submits nothing when clicked, and leaves the form's own button its default", async () => {
    const { page, submits } = await triggers();
    for (const name of names) await click(buttonNamed(page, name));
    const afterTriggers = [...submits];
    await click(buttonNamed(page, "Hantar"));
    expect({ afterTriggers, submits }).toEqual({
      afterTriggers: [],
      submits: ["Hantar"],
    });
  });

  test("keeps an author's `type`, on a bare TooltipTrigger and on TableTooltip", async () => {
    const { page, submits } = await form(
      bareTooltip("Hantar maklumat", { type: "submit" }),
      createElement(
        TableTooltip,
        { key: "table-tooltip", "aria-label": "Hantar jadual", type: "submit" },
        "Maklumat lanjut",
      ),
    );
    const triggers = ["Hantar maklumat", "Hantar jadual"].map((name) =>
      buttonNamed(page, name),
    );
    for (const trigger of triggers) await click(trigger);
    expect({
      types: triggers.map((trigger) => trigger.getAttribute("type")),
      submits,
    }).toEqual({
      types: ["submit", "submit"],
      submits: ["Hantar maklumat", "Hantar jadual"],
    });
  });

  test("with `asChild`, takes its child's own `type`", async () => {
    const child = (name: string, type?: "submit" | "button") =>
      createElement(
        Tooltip,
        { key: name },
        createElement(
          TooltipTrigger,
          { asChild: true },
          createElement("button", { "aria-label": name, type }, "?"),
        ),
        createElement(TooltipContent, null, "Maklumat lanjut"),
      );
    const { page } = await form(
      child("Tanpa jenis"),
      child("Jenis hantar", "submit"),
    );
    expect([
      buttonNamed(page, "Tanpa jenis").getAttribute("type"),
      buttonNamed(page, "Jenis hantar").getAttribute("type"),
    ]).toEqual([null, "submit"]);
  });
});
