// @vitest-environment happy-dom
//
// AutoToast's list of toasts. A toast leaves it once it has closed and Radix
// has unmounted it, so the ToastRoots AutoToast keeps mounted don't grow with
// every toast (#362), and an `id` names the list, not each toast (#361). Each
// test runs with and without StrictMode, which runs effects and their
// cleanups an extra time. Nothing animates here, so these toasts close with
// no exit animation; the style package's toast test covers one that has it.
import {
  act,
  createElement,
  Fragment,
  StrictMode,
  useEffect,
  type ComponentProps,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { useToast } from "../hooks";
import { AutoToast, type ToastEvent } from "./toast";

// How many ToastRoots are mounted, counted at the Radix part each one wraps.
// A closed toast's stays mounted, rendering nothing, until its ToastRoot goes.
const roots = vi.hoisted(() => ({ mounted: 0 }));
vi.mock("@radix-ui/react-toast", async (importOriginal) => {
  const radix = await importOriginal<typeof import("@radix-ui/react-toast")>();
  const { createElement, forwardRef, useEffect } = await import("react");
  type RootProps = ComponentProps<typeof radix.Root>;
  const Root = forwardRef<HTMLLIElement, RootProps>((props, ref) => {
    useEffect(() => {
      roots.mounted++;
      return () => {
        roots.mounted--;
      };
    }, []);
    return createElement(radix.Root, { ...props, ref });
  });
  return { ...radix, Root };
});

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let unmount = async () => {};

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// No test logs an error or a warning, and nothing is left mounted
afterEach(async () => {
  await unmount();
  const logged = [
    ...vi.mocked(console.error).mock.calls,
    ...vi.mocked(console.warn).mock.calls,
  ];
  vi.restoreAllMocks();
  vi.useRealTimers();
  expect(logged).toEqual([]);
  expect(roots.mounted).toBe(0);
});

describe.each([
  ["in StrictMode", StrictMode],
  ["outside StrictMode", Fragment],
] as const)("AutoToast %s", (_, Mode) => {
  // An AutoToast with `props`. `fire` fires a toast with each title, through
  // the library's toast hook, as an app fires them.
  async function autoToast(props: ComponentProps<typeof AutoToast> = {}) {
    let toast: (event: ToastEvent) => void = () => {};
    const Fire = () => {
      const hook = useToast();
      useEffect(() => {
        toast = hook.toast;
      });
      return null;
    };
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    unmount = async () => {
      await act(async () => root.unmount());
      container.remove();
    };
    await act(async () =>
      root.render(
        createElement(
          Mode,
          null,
          createElement(AutoToast, props),
          createElement(Fire),
        ),
      ),
    );
    return {
      fire: async (...titles: string[]) => {
        for (const title of titles)
          await act(async () => toast({ variant: "info", title }));
      },
    };
  }

  const toasts = () => [...document.querySelectorAll("li")];
  const titles = () => toasts().map((toast) => toast.textContent);
  const close = (title: string) =>
    act(async () =>
      toasts()
        .find((toast) => toast.textContent === title)!
        .querySelector("button")!
        .click(),
    );
  const wait = (ms: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });

  test("unmounts each ToastRoot once its toast's duration is over", async () => {
    const { fire } = await autoToast({ duration: 1000 });
    await fire("A", "B", "C");
    expect(roots.mounted).toBe(3);
    await wait(1100);
    expect(titles()).toEqual([]);
    expect(roots.mounted).toBe(0);
  });

  test("unmounts a ToastRoot once its toast is closed with the close button", async () => {
    const { fire } = await autoToast();
    await fire("A", "B", "C");
    await close("B");
    expect(titles()).toEqual(["A", "C"]);
    expect(roots.mounted).toBe(2);
  });

  test("keeps the other toasts open when one closes, and shows the next one", async () => {
    const { fire } = await autoToast();
    await fire("A", "B", "C");
    const [, b, c] = toasts();
    await close("A");
    await fire("D");
    expect(titles()).toEqual(["B", "C", "D"]);
    // The same elements: neither toast was rebuilt, or given another's state
    expect(toasts().slice(0, 2)).toEqual([b, c]);
    expect(toasts().map((toast) => toast.dataset.state)).toEqual([
      "open",
      "open",
      "open",
    ]);
  });

  test("calls an `onOpenChange` passed to it, once for each toast that closes", async () => {
    const onOpenChange = vi.fn();
    const { fire } = await autoToast({ onOpenChange });
    await fire("A", "B");
    expect(onOpenChange).not.toHaveBeenCalled();
    await close("A");
    expect(onOpenChange.mock.calls).toEqual([[false]]);
    expect(titles()).toEqual(["B"]);
    expect(roots.mounted).toBe(1);
  });

  // `open` applies to every toast. A toast hidden with it wasn't closed by
  // its duration or by the reader, so it stays in the list.
  test("keeps a toast that `open` hides", async () => {
    const { fire } = await autoToast({ open: false });
    await fire("A");
    expect(titles()).toEqual([]);
    expect(roots.mounted).toBe(1);
  });

  test("puts an `id` on the list that holds the toasts, and on no toast", async () => {
    const { fire } = await autoToast({ id: "notis" });
    const named = () => [...document.querySelectorAll('[id="notis"]')];
    const [list, ...others] = named();
    expect(others).toEqual([]);
    expect(list!.tagName).toBe("OL");
    await fire("A", "B", "C");
    expect(named()).toEqual([list]);
    expect(toasts().map((toast) => toast.parentElement)).toEqual([
      list,
      list,
      list,
    ]);
    expect(toasts().filter((toast) => toast.hasAttribute("id"))).toEqual([]);
  });
});
