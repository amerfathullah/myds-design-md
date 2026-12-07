// @vitest-environment happy-dom
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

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

// Mounts `element` in a container on the page, as an app would. The open
// content portals into `<body>`, outside the container.
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(element));
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// No test logs an error or a warning, or leaves anything on the page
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

// An open Dropdown with one item, given `props`
const dropdown = (props: Partial<Parameters<typeof DropdownItem>[0]>) =>
  createElement(
    Dropdown,
    { open: true },
    createElement(DropdownTrigger, null, "Actions"),
    createElement(
      DropdownContent,
      null,
      createElement(DropdownItem, props, "Item"),
    ),
  );

// The open menu's one item's classes
const itemClasses = () =>
  document.querySelector('[role="menuitem"]')!.className.split(" ");

// How a focused item, the one the arrow keys or the pointer move to, shows
// (#270). A `default` item's `bg-washed-active` fill and a `danger` item's
// `bg-danger-50` don't reach 3:1 against the panel, so each also draws a 3px
// inset ring, in `fr-primary` or `fr-danger`. happy-dom doesn't compute the
// cascade, so the classes are what's checked; the style package's
// menu-item-ring test renders them.
const RING_COLOUR = {
  default: "focus:ring-fr-primary",
  danger: "focus:ring-fr-danger",
} as const;
const HIGHLIGHT = {
  default: [
    "focus:bg-bg-washed-active",
    "focus:text-txt-black-900",
    "focus:ring-3",
    "focus:ring-inset",
    RING_COLOUR.default,
  ],
  danger: [
    "focus:bg-bg-danger-50",
    "focus:ring-3",
    "focus:ring-inset",
    RING_COLOUR.danger,
  ],
} as const;

describe.each(["default", "danger"] as const)(
  "a focused `%s` DropdownItem",
  (variant) => {
    const other = variant === "default" ? "danger" : "default";

    test("draws its fill and a 3px inset ring in its own colour", async () => {
      await mount(dropdown({ variant }));
      const classes = itemClasses();

      expect(classes).toEqual(expect.arrayContaining([...HIGHLIGHT[variant]]));
      expect(classes).not.toContain(RING_COLOUR[other]);
    });

    test("keeps its fill and ring with a className you pass", async () => {
      await mount(dropdown({ variant, className: "font-semibold" }));

      expect(itemClasses()).toEqual(
        expect.arrayContaining([...HIGHLIGHT[variant], "font-semibold"]),
      );
    });
  },
);

test("a DropdownItem without `variant` draws a `default` item's ring", async () => {
  await mount(dropdown({}));

  expect(itemClasses()).toEqual(expect.arrayContaining([...HIGHLIGHT.default]));
});
