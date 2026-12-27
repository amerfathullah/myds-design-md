// @vitest-environment happy-dom
// How the trigger of a Select or a Dropdown takes focus as a press closes
// what it opened (#450). happy-dom doesn't compute `:focus-visible` as
// browsers do, so these check the options the library focuses the trigger
// with; the style package's trigger-focus-return.test.mjs checks the rings in
// Chromium.
import {
  act,
  createElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  useContext,
  version as reactVersion,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "../components/dropdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/select";
import { dropClosingTap } from "./pointer-close";
import { sharedContext } from "./registry";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` on the page, and returns how to render it again
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  const render = (element: ReactElement) =>
    act(async () => root.render(element));
  await render(element);
  return render;
}

// The options of each `focus()` on the trigger since the content opened
let focuses: (FocusOptions | undefined)[] = [];

beforeEach(() => {
  focuses = [];
  const focus = HTMLElement.prototype.focus;
  vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(function (
    this: HTMLElement,
    options,
  ) {
    if (this.id === "trigger") focuses.push(options);
    focus.call(this, options);
  });
});

afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  vi.restoreAllMocks();
});

type Props = {
  open: boolean;
  triggerRef?: Ref<HTMLButtonElement>;
  contentRef?: Ref<HTMLDivElement>;
  // Renders around the trigger and the content, inside the root
  around?: (children: ReactNode) => ReactNode;
};

const parts = (around: Props["around"], ...children: ReactNode[]) =>
  around ? around(children) : children;

const select = ({ open, triggerRef, contentRef, around }: Props) =>
  createElement(
    Select,
    { open },
    parts(
      around,
      createElement(
        SelectTrigger,
        { key: "trigger", id: "trigger", ref: triggerRef },
        createElement(SelectValue, { placeholder: "Pick" }),
      ),
      createElement(
        SelectContent,
        { key: "content", ref: contentRef },
        createElement(SelectItem, { value: "a" }, "A"),
      ),
    ),
  );

const dropdown = ({ open, triggerRef, contentRef, around }: Props) =>
  createElement(
    Dropdown,
    { open },
    parts(
      around,
      createElement(
        DropdownTrigger,
        { key: "trigger", id: "trigger", ref: triggerRef },
        "Actions",
      ),
      createElement(
        DropdownContent,
        { key: "content", ref: contentRef },
        createElement(DropdownItem, null, "Edit"),
      ),
    ),
  );

const pointer = (type: string, button = 0) =>
  document.body.dispatchEvent(
    new PointerEvent(type, { bubbles: true, button }),
  );
const key = () =>
  document.body.dispatchEvent(
    new KeyboardEvent("keydown", { bubbles: true, key: "Shift" }),
  );

// Opens `layer`, presses, then closes it, as an app that holds `open` does.
// Radix returns focus on a timer.
async function pressAndClose(
  layer: (props: Props) => ReactElement,
  press: () => void,
  props: Partial<Props> = {},
) {
  const render = await mount(layer({ ...props, open: false }));
  await render(layer({ ...props, open: true }));
  focuses = [];
  press();
  await render(layer({ ...props, open: false }));
  await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
}

const layers = {
  // Radix's own `focus()` comes second, and does nothing in a browser
  Select: {
    layer: select,
    ours: { preventScroll: true, focusVisible: false },
    radix: { preventScroll: true },
  },
  Dropdown: {
    layer: dropdown,
    ours: { focusVisible: false },
    radix: undefined,
  },
};

describe.each(Object.entries(layers))("%s", (_, { layer, ours, radix }) => {
  test.each([
    ["a press", () => pointer("pointerdown")],
    ["a release", () => pointer("pointerup")],
    ["a press after a key", () => (key(), pointer("pointerdown"))],
  ])(
    "focuses its trigger without `:focus-visible` after %s",
    async (_, press) => {
      await pressAndClose(layer, press);
      expect(focuses).toEqual([ours, radix]);
    },
  );

  test.each([
    ["no press", () => {}],
    ["a key", key],
    ["a key after a press", () => (pointer("pointerdown"), key())],
    ["a press of the middle button", () => pointer("pointerdown", 1)],
  ])("leaves its trigger's focus to Radix after %s", async (_, press) => {
    await pressAndClose(layer, press);
    expect(focuses).toEqual([radix]);
  });

  test("keeps the press through a render that changes the consumer's ref", async () => {
    const props = () => ({ contentRef: () => {} });
    const render = await mount(layer({ ...props(), open: false }));
    await render(layer({ ...props(), open: true }));
    focuses = [];
    pointer("pointerdown");
    await render(layer({ ...props(), open: true }));
    await render(layer({ ...props(), open: false }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
    expect(focuses).toEqual([ours, radix]);
  });

  test("gives the consumer's refs its trigger and its content", async () => {
    const trigger = { current: null as HTMLButtonElement | null };
    const contents: (string | null)[] = [];
    await pressAndClose(layer, () => {}, {
      triggerRef: trigger,
      contentRef: (node) => void contents.push(node && node.role),
    });
    expect(trigger.current?.id).toBe("trigger");
    expect(contents.at(0)).toMatch(/^(listbox|menu)$/);
    expect(contents.at(-1)).toBeNull();
  });

  // React 18 doesn't run a cleanup a callback ref returns
  test.skipIf(reactVersion.startsWith("18."))(
    "runs the cleanup the consumer's ref returns, and no call with `null`",
    async () => {
      const calls: string[] = [];
      await pressAndClose(layer, () => {}, {
        contentRef: (node) => {
          calls.push(node ? "node" : "null");
          return () => void calls.push("cleanup");
        },
      });
      expect(calls).toEqual(["node", "cleanup"]);
    },
  );

  test("stops listening once it closes", async () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    await pressAndClose(layer, () => pointer("pointerdown"));
    const ours = (calls: unknown[][]) =>
      calls
        .filter(([type]) => /^(pointerdown|pointerup|keydown)$/.test(`${type}`))
        .map(([type]) => type)
        .sort();
    expect(ours(add.mock.calls).length).toBeGreaterThan(0);
    expect(ours(remove.mock.calls)).toEqual(ours(add.mock.calls));
  });
});

// The contexts as an older copy's roots provide them. The registry holds the
// one context of each name, which an older copy, loaded first, makes.
test("a Select root of an older copy, whose context holds no trigger, leaves focus to Radix", async () => {
  const SelectContext = sharedContext<Record<string, unknown>>(
    "SelectContext",
    {},
  );
  const Older = ({ children }: { children?: ReactNode }) => {
    const { _trigger, ...older } = useContext(SelectContext);
    expect(_trigger).toBeDefined();
    return createElement(SelectContext.Provider, { value: older }, children);
  };
  await pressAndClose(select, () => pointer("pointerdown"), {
    around: (children) => createElement(Older, null, children),
  });
  expect(focuses).toEqual([layers.Select.radix]);
});

test("a Dropdown root of an older copy, which provides no context, leaves focus to Radix", async () => {
  const DropdownContext = sharedContext<unknown>("DropdownContext", null);
  await pressAndClose(dropdown, () => pointer("pointerdown"), {
    around: (children) =>
      createElement(DropdownContext.Provider, { value: null }, children),
  });
  expect(focuses).toEqual([layers.Dropdown.radix]);
});

// What Chromium's touch events don't show: a pen, whose touch events not
// every browser sends, and a touch that turned into a scroll. The style
// package's test taps in Chromium.
describe("dropClosingTap", () => {
  const press = (pointerType: string, target: Element = document.body) => {
    const event = new PointerEvent("pointerdown", {
      bubbles: true,
      pointerType,
    });
    target.dispatchEvent(event);
    dropClosingTap(event);
  };
  // Whether what the touch would click is dropped
  const lift = (cancelable = true) => {
    const event = new Event("touchend", { bubbles: true, cancelable });
    document.body.dispatchEvent(event);
    return event.defaultPrevented;
  };

  test.each(["touch", "pen"])("drops one %s, not the next", (type) => {
    press(type);
    expect([lift(), lift()]).toEqual([true, false]);
  });

  test("leaves a mouse, which can come with a touchscreen, alone", () => {
    press("mouse");
    expect(lift()).toBe(false);
  });

  test("ends at the next press, if the pen sent no touch events", () => {
    press("pen");
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }),
    );
    expect(lift()).toBe(false);
  });

  test("ends with a touch that's cancelled, or that scrolled the page", () => {
    press("touch");
    document.body.dispatchEvent(new Event("touchcancel", { bubbles: true }));
    expect(lift()).toBe(false);
    press("touch");
    expect([lift(false), lift()]).toEqual([false, false]);
  });

  test("leaves a press on a control, or inside one, alone", () => {
    const button = document.body.appendChild(document.createElement("button"));
    const icon = button.appendChild(document.createElement("span"));
    press("touch", icon);
    expect(lift()).toBe(false);
    button.remove();
  });
});
