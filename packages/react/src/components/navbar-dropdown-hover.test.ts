// @vitest-environment happy-dom
//
// While keyboard focus is on an item of an open NavbarMenuDropdown, the mouse
// neither switches to another dropdown nor closes this one. Radix follows the
// mouse whatever opened the dropdown, and a value change unmounts the items,
// so focus fell to `<body>` (#295). In the mobile menu, the mouse never opens,
// switches or closes a dropdown, wherever focus is (#480).
import {
  act,
  createElement,
  Fragment,
  type ReactElement,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import type { Window as HappyWindow } from "happy-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";
import {
  Navbar,
  NavbarAction,
  NavbarMenu,
  NavbarMenuDropdown,
  NavbarMenuItem,
} from "./navbar";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(element));
}

// Resizes happy-dom's window to `width`
const resize = (width: number) =>
  act(async () =>
    (window as unknown as HappyWindow).happyDOM.setViewport({ width }),
  );

// happy-dom's window size, which is below `xl:` (1280px)
const defaultWidth = 1024;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// No test logs an error or a warning, and nothing is left on the page. The
// window is back to its default size.
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  await resize(defaultWidth);
  const logged = [
    ...vi.mocked(console.error).mock.calls,
    ...vi.mocked(console.warn).mock.calls,
  ];
  vi.restoreAllMocks();
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

const item = (href: string, children: string) =>
  createElement(NavbarMenuItem, { href, children });

// A dropdown titled `title`, holding `items`
const dropdown = (title: string, ...items: ReactElement[]) =>
  createElement(NavbarMenuDropdown, {
    title,
    children: createElement(Fragment, null, ...items),
  });

// A Navbar whose menu holds a plain item and two dropdowns, A and B, and its
// toggle, after `before` on the page. Returns the toggle.
async function navbar(before: ReactNode = null) {
  await mount(
    createElement(
      "div",
      null,
      before,
      createElement(
        Navbar,
        null,
        createElement(
          NavbarMenu,
          null,
          item("#menu-1", "Menu 1"),
          dropdown("Drop A", item("#a1", "Sub A1"), item("#a2", "Sub A2")),
          dropdown("Drop B", item("#b1", "Sub B1"), item("#b2", "Sub B2")),
        ),
        createElement(NavbarAction),
      ),
    ),
  );
  return document.querySelector<HTMLButtonElement>(
    'button[aria-label="Menu"]',
  )!;
}

// The mobile menu's panel, which is on the page only while the menu is open
const panel = () => document.querySelector<HTMLElement>('[role="dialog"]');

// The trigger titled `title`, in the open mobile menu's panel if there is
// one, else in the desktop list
function trigger(title: string) {
  const scope = panel() ?? document.querySelector("nav")!;
  const found = [...scope.querySelectorAll("button")].filter(
    (button) => button.textContent === title,
  );
  expect(found).toHaveLength(1);
  return found[0]!;
}

const link = (href: string) =>
  document.querySelector<HTMLAnchorElement>(`a[href="${href}"]`);

const wait = (ms: number) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

const key = (target: Element, name: string) =>
  act(
    async () =>
      void target.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: name,
          bubbles: true,
          cancelable: true,
        }),
      ),
  );

// Focuses `opener`, opens its dropdown with a click, as the issue's runs
// did, and moves keyboard focus into it with ArrowDown
async function arrowInto(opener: HTMLButtonElement) {
  await act(async () => opener.focus());
  await act(async () => opener.click());
  await key(opener, "ArrowDown");
}

const mouse = (type: string, target: Element, init: PointerEventInit = {}) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: type !== "pointerenter",
      cancelable: true,
      pointerType: "mouse",
      ...init,
    }),
  );

// The mouse arriving on `target` and moving over it
const hover = (target: Element) =>
  act(async () => {
    mouse("pointerover", target);
    mouse("pointerenter", target);
    mouse("pointermove", target);
  });

// The mouse leaving `target` for `<body>`
const leave = (target: Element) =>
  act(async () => {
    mouse("pointerout", target, { relatedTarget: document.body });
    mouse("pointerleave", target, { relatedTarget: document.body });
  });

// The text of what has focus, or "<body>"
function focused() {
  const active = document.activeElement;
  return !active || active === document.body
    ? "<body>"
    : (active.textContent ?? "");
}

// What the keyboard and the two dropdowns are doing
const state = () => ({
  focused: focused(),
  a: trigger("Drop A").getAttribute("aria-expanded"),
  b: trigger("Drop B").getAttribute("aria-expanded"),
});

// Keyboard focus on Sub A1, in the open dropdown A
const heldInA = { focused: "Sub A1", a: "true", b: "false" };

// The desktop list from `xl:` up, and the mobile menu, opened with its toggle,
// below it, and whether hover opens and switches dropdowns there
const menus = [
  [
    "the desktop list",
    async () => {
      await resize(1440);
      await navbar();
    },
    true,
  ],
  [
    "the mobile menu",
    async () => {
      const toggle = await navbar();
      await act(async () => toggle.click());
      expect(panel()).not.toBeNull();
    },
    false,
  ],
] as const;

describe.each(menus)(
  "In %s, with keyboard focus on a dropdown's item",
  (_, open, hoverOpens) => {
    test("the mouse arriving on another dropdown's trigger leaves focus and the dropdown where they are", async () => {
      await open();
      await arrowInto(trigger("Drop A"));
      const a1 = link("#a1")!;
      expect(state()).toEqual(heldInA);
      await hover(trigger("Drop B"));
      await wait(250);
      expect(state()).toEqual(heldInA);
      expect(a1.isConnected).toBe(true);
      expect(document.activeElement).toBe(a1);
    });

    test("the mouse leaving the open dropdown doesn't close it", async () => {
      await open();
      await arrowInto(trigger("Drop A"));
      const a1 = link("#a1")!;
      const content = document.getElementById(
        trigger("Drop A").getAttribute("aria-controls")!,
      )!;
      await hover(content);
      await leave(content);
      await wait(200);
      expect(state()).toEqual(heldInA);
      expect(document.activeElement).toBe(a1);
    });

    // The mouse left the trigger while the trigger had focus, which started
    // Radix's 150ms close, before ArrowDown moved focus into the items
    test("the mouse coming back onto the dropdown's trigger still cancels a close it started before", async () => {
      await open();
      const opener = trigger("Drop A");
      await act(async () => opener.focus());
      await act(async () => opener.click());
      await hover(opener);
      await leave(opener);
      await key(opener, "ArrowDown");
      await hover(opener);
      await wait(250);
      expect(state()).toEqual(heldInA);
    });

    test("a click on another dropdown's trigger still opens it", async () => {
      await open();
      await arrowInto(trigger("Drop A"));
      const other = trigger("Drop B");
      await hover(other);
      // A press focuses the button it lands on, then clicks it
      await act(async () => other.focus());
      await act(async () => other.click());
      expect(state()).toEqual({ focused: "Drop B", a: "false", b: "true" });
    });

    test("Escape still closes the dropdown and focuses its trigger, and hover works again after, in the desktop list alone", async () => {
      await open();
      await arrowInto(trigger("Drop A"));
      await hover(trigger("Drop B"));
      await key(document.activeElement!, "Escape");
      expect(state()).toEqual({ focused: "Drop A", a: "false", b: "false" });
      await act(async () => void mouse("pointermove", trigger("Drop B")));
      await wait(250);
      expect(state()).toEqual({
        focused: "Drop A",
        a: "false",
        b: String(hoverOpens),
      });
    });
  },
);

describe.each(menus)("In %s", (_, open, hoverOpens) => {
  test(`with keyboard focus on the open dropdown's trigger, hover ${hoverOpens ? "still switches" : "doesn't switch"} dropdowns`, async () => {
    await open();
    const opener = trigger("Drop A");
    await act(async () => opener.focus());
    await act(async () => opener.click());
    expect(state()).toEqual({ focused: "Drop A", a: "true", b: "false" });
    await hover(trigger("Drop B"));
    await wait(250);
    expect(state()).toEqual({
      focused: "Drop A",
      a: String(!hoverOpens),
      b: String(hoverOpens),
    });
  });
});

// An open Accordion panel is labelled by its trigger, which controls it, as
// an open dropdown's content is
test("Keyboard focus in an open Accordion elsewhere on the page doesn't stop hover opening a dropdown", async () => {
  await resize(1440);
  await navbar(
    createElement(
      Accordion,
      { type: "single", defaultValue: "faq" },
      createElement(
        AccordionItem,
        { value: "faq" },
        createElement(AccordionTrigger, null, "Soalan"),
        createElement(
          AccordionContent,
          null,
          createElement("a", { href: "#jawapan" }, "Jawapan"),
        ),
      ),
    ),
  );
  const answer = link("#jawapan")!;
  await act(async () => answer.focus());
  expect(answer.matches(":focus-visible")).toBe(true);
  await hover(trigger("Drop A"));
  await wait(250);
  expect(state()).toEqual({ focused: "Jawapan", a: "true", b: "false" });
});
