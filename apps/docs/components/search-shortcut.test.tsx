// "/" focuses the search bar, but stays in the field someone types it in, and
// can be turned off (#406)
import { act, useRef, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  SearchBar,
  SearchBarHint,
  SearchBarInput,
  SearchBarInputContainer,
} from "@amerfathullah/myds-react/search-bar";

// The choice is kept in the module too, so each test loads it anew, as a
// reload does
type Shortcut = typeof import("./search-shortcut");
let shortcut: Shortcut;
const reload = async () => {
  vi.resetModules();
  shortcut = await import("./search-shortcut");
};

let root: Root;
const one = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const render = (element: ReactNode) => act(async () => root.render(element));

function Bar({ name, active }: { name: string; active?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const on = shortcut.useSearchShortcut(input, active);
  return (
    <>
      <SearchBar>
        <SearchBarInputContainer>
          <SearchBarInput aria-label={name} ref={input} />
          {on && <SearchBarHint>Press / to search</SearchBarHint>}
        </SearchBarInputContainer>
      </SearchBar>
      <shortcut.SearchShortcutCheckbox>
        Use the / key
      </shortcut.SearchShortcutCheckbox>
    </>
  );
}

// Presses "/" where the focus is. Returns whether it would be typed there.
const slash = async (keys: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", {
    key: "/",
    bubbles: true,
    cancelable: true,
    ...keys,
  });
  await act(async () => {
    (document.activeElement ?? document.body).dispatchEvent(event);
  });
  return !event.defaultPrevented;
};
const focused = () => document.activeElement?.getAttribute("aria-label");

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  localStorage.clear();
  await reload();
  root = createRoot(document.body.appendChild(document.createElement("div")));
});

afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("/ focuses the input and isn't typed into it", async () => {
  await render(<Bar name="Search" />);
  expect(await slash()).toBe(false);
  expect(focused()).toBe("Search");
  // The input now has focus, so the next one is typed
  expect(await slash()).toBe(true);
});

// Some keyboards type "/" with Shift
test("/ typed with Shift works too", async () => {
  await render(<Bar name="Search" />);
  await slash({ shiftKey: true });
  expect(focused()).toBe("Search");
});

test.each([
  ["an input", <input key="0" aria-label="other" />],
  ["a textarea", <textarea key="1" aria-label="other" />],
  ["a select", <select key="2" aria-label="other" />],
  [
    "an editable region",
    <div
      key="3"
      aria-label="other"
      contentEditable
      suppressContentEditableWarning
      tabIndex={0}
    />,
  ],
])("/ typed in %s stays there", async (_, field) => {
  await render(
    <>
      <Bar name="Search" />
      {field}
    </>,
  );
  one("[aria-label=other]").focus();
  expect(await slash()).toBe(true);
  expect(focused()).toBe("other");
});

test.each(["ctrlKey", "altKey", "metaKey"])(
  "/ with %s does nothing",
  async (modifier) => {
    await render(<Bar name="Search" />);
    expect(await slash({ [modifier]: true })).toBe(true);
    expect(document.activeElement).toBe(document.body);
  },
);

test("only the first active bar answers", async () => {
  await render(
    <>
      <Bar name="one" active={false} />
      <Bar name="two" />
      <Bar name="three" />
    </>,
  );
  await slash();
  expect(focused()).toBe("two");
});

test("the checkbox turns / and its hint off for every bar, and it stays off", async () => {
  const bars = (
    <>
      <Bar name="one" />
      <Bar name="two" />
    </>
  );
  await render(bars);
  const boxes = () =>
    [...document.querySelectorAll("[role=checkbox]")].map((box) =>
      box.getAttribute("aria-checked"),
    );
  expect(boxes()).toEqual(["true", "true"]);
  await act(async () => one("[role=checkbox]").click());
  expect(boxes()).toEqual(["false", "false"]);
  expect(document.body.textContent).not.toContain("Press / to search");
  one("[role=checkbox]").blur();
  expect(await slash()).toBe(true);
  expect(document.activeElement).toBe(document.body);

  await act(async () => root.unmount());
  await reload();
  root = createRoot(document.body.appendChild(document.createElement("div")));
  await render(<Bar name="one" />);
  expect(boxes()).toEqual(["false"]);

  await act(async () => one("[role=checkbox]").click());
  one("[role=checkbox]").blur();
  await slash();
  expect(focused()).toBe("one");
});

test("the checkbox works while the browser blocks storage", async () => {
  const blocked = () => {
    throw new DOMException("blocked", "SecurityError");
  };
  vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
  await render(<Bar name="Search" />);
  await act(async () => one("[role=checkbox]").click());
  one("[role=checkbox]").blur();
  expect(await slash()).toBe(true);
});
