// @vitest-environment happy-dom
//
// InputOTP's value, uncontrolled and controlled (#331). InputOTP keeps the
// uncontrolled value itself and always gives input-otp a `value`. input-otp
// passes a `defaultValue` it's given on to its `<input>` beside its own
// `value`, which React logs as an error, and ignores one that isn't a string,
// so a number showed nothing.
import {
  act,
  createElement,
  useState,
  type ComponentProps,
  type ReactElement,
} from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { InputOTP, InputOTPSlot } from "./input-otp";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

beforeEach(() => {
  for (const method of ["error", "warn"] as const)
    vi.spyOn(console, method).mockImplementation(() => {});
});

// No test logs an error or a warning, React's included, and nothing is left on
// the page. React logs the error above once per copy of itself, so the test
// that's first to give a `defaultValue` is the one that sees it.
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  const logged = (["error", "warn"] as const).flatMap(
    (method) => vi.mocked(console[method]).mock.calls,
  );
  vi.restoreAllMocks();
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

// input-otp sets timers after it mounts and after each change, the last at
// 50ms, which update its state
const settle = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 60)));

type Props = Partial<ComponentProps<typeof InputOTP>>;

// A four-character InputOTP
const otp = (props: Props = {}): ReactElement =>
  createElement(InputOTP, {
    maxLength: 4,
    "aria-label": "Code",
    ...props,
    children: [0, 1, 2, 3].map((index) =>
      createElement(InputOTPSlot, {
        key: index,
        index,
        // The tests find a slot by its title
        title: "slot",
      }),
    ),
  });

// A container on the page, which the test's end takes off it
function container() {
  const within = document.body.appendChild(document.createElement("div"));
  unmounts.push(async () => within.remove());
  return within;
}

async function mount(element: ReactElement) {
  const within = container();
  const root = createRoot(within);
  unmounts.push(() => act(async () => root.unmount()));
  await act(async () => root.render(element));
  await settle();
  return {
    within,
    rerender: async (next: ReactElement) => {
      await act(async () => root.render(next));
      await settle();
    },
  };
}

const input = (within: ParentNode) => within.querySelector("input")!;

// What the `<input>` and the slots hold
const shown = (within: ParentNode) => ({
  input: input(within).value,
  slots: [...within.querySelectorAll('[title="slot"]')].map(
    (slot) => slot.textContent,
  ),
});

const showing = (value: string) => ({
  input: value,
  slots: [0, 1, 2, 3].map((index) => value[index] ?? ""),
});

// Puts `value` in the `<input>`, as typing it does: past React's own `value`
// setter, so React sees a change
async function type(within: ParentNode, value: string) {
  const { set } = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )!;
  await act(async () => {
    set!.call(input(within), value);
    input(within).dispatchEvent(new Event("input", { bubbles: true }));
  });
  await settle();
}

describe("`defaultValue`", () => {
  test.each<[string, Props, string]>([
    ["a full one", { defaultValue: "AB12" }, "AB12"],
    ["a partial one", { defaultValue: "AB" }, "AB"],
    ["a disabled field's", { defaultValue: "AB12", disabled: true }, "AB12"],
    ["a number, as its text", { defaultValue: 1234 }, "1234"],
    ["zero, as its text", { defaultValue: 0 }, "0"],
    ["none", {}, ""],
    ["`undefined`", { defaultValue: undefined }, ""],
  ])("%s shows in the `<input>` and the slots", async (_, props, value) => {
    const { within } = await mount(otp(props));
    expect(shown(within)).toEqual(showing(value));
  });

  test("server-rendered, then hydrated, shows and recovers from no error", async () => {
    const recovered: unknown[] = [];
    const element = otp({ defaultValue: 1234 });
    const within = container();
    within.innerHTML = renderToString(element);
    expect(shown(within)).toEqual(showing("1234"));
    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(within, element, {
        onRecoverableError: (error) => void recovered.push(error),
      });
    });
    unmounts.push(() => act(async () => root.unmount()));
    await settle();
    expect(shown(within)).toEqual(showing("1234"));
    expect(recovered).toEqual([]);
  });

  test("is only where the field starts: a new one on a later render changes nothing", async () => {
    const { within, rerender } = await mount(otp({ defaultValue: "AB" }));
    await rerender(otp({ defaultValue: "CD" }));
    expect(shown(within)).toEqual(showing("AB"));
  });
});

test.each<[string, Props]>([
  ["no `defaultValue`", {}],
  ["a string", { defaultValue: "12" }],
  ["a number", { defaultValue: 12 }],
])(
  "uncontrolled, with %s, typing shows, and calls `onChange` for each change and `onComplete` once full",
  async (_, props) => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    const { within } = await mount(
      // `onComplete` is input-otp's own, which InputOTP passes on and its
      // props type leaves out
      otp({ ...props, onChange, ...({ onComplete } as object) }),
    );
    await type(within, "123");
    expect(shown(within)).toEqual(showing("123"));
    expect(onComplete).not.toHaveBeenCalled();
    await type(within, "1234");
    expect(shown(within)).toEqual(showing("1234"));
    expect(onChange.mock.calls).toEqual([["123"], ["1234"]]);
    expect(onComplete.mock.calls).toEqual([["1234"]]);
  },
);

describe("controlled by `value`", () => {
  test("shows what the author sets, not what was typed", async () => {
    function UpperCase() {
      const [value, setValue] = useState("ab");
      return otp({
        value,
        onChange: (next) => setValue(next.toUpperCase()),
      });
    }
    const { within } = await mount(createElement(UpperCase));
    expect(shown(within)).toEqual(showing("ab"));
    await type(within, "abc");
    expect(shown(within)).toEqual(showing("ABC"));
  });

  test("keeps its `value` when the author ignores a change, and shows a new one", async () => {
    const onChange = vi.fn();
    const { within, rerender } = await mount(otp({ value: "AB", onChange }));
    await type(within, "ABC");
    expect(onChange.mock.calls).toEqual([["ABC"]]);
    expect(shown(within)).toEqual(showing("AB"));
    await rerender(otp({ value: "", onChange }));
    expect(shown(within)).toEqual(showing(""));
  });
});
