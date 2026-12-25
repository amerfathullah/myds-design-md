// @vitest-environment happy-dom
//
// What each `useToast()` call returns: a list of its own, that fills with
// every toast fired between its `subscribe()` and its `unsubscribe()` (#362).
import { act, createElement, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";

import { useToast } from ".";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
});

// A component that calls `useToast()`. Returns what each render's call
// returned, and `rerender`, which renders it again.
async function mountHook() {
  const renders: ReturnType<typeof useToast>[] = [];
  let rerender = () => {};
  const Component = () => {
    const [, setCount] = useState(0);
    rerender = () => setCount((count) => count + 1);
    renders.push(useToast());
    return null;
  };
  const root = createRoot(document.createElement("div"));
  unmounts.push(() => act(async () => root.unmount()));
  await act(async () => root.render(createElement(Component)));
  return {
    renders,
    latest: () => renders.at(-1)!,
    rerender: () => act(async () => rerender()),
  };
}

const titles = ({ latest }: Awaited<ReturnType<typeof mountHook>>) =>
  latest().toasts.map((toast) => toast.title);

test("`unsubscribe` from a later render stops what an earlier `subscribe` started", async () => {
  const hook = await mountHook();
  await act(async () => hook.renders[0]!.subscribe());
  await act(async () => hook.latest().toast({ variant: "info", title: "A" }));
  await hook.rerender();
  expect(titles(hook)).toEqual(["A"]);
  await act(async () => hook.latest().unsubscribe());
  await act(async () => hook.latest().toast({ variant: "info", title: "B" }));
  expect(titles(hook)).toEqual(["A"]);
});

test("`subscribe` and `unsubscribe` are the same functions in every render", async () => {
  const hook = await mountHook();
  await hook.rerender();
  expect(hook.latest().subscribe).toBe(hook.renders[0]!.subscribe);
  expect(hook.latest().unsubscribe).toBe(hook.renders[0]!.unsubscribe);
});

test("each call has its own `toasts`, which fills only once it subscribes", async () => {
  const [one, other] = [await mountHook(), await mountHook()];
  await act(async () => one.latest().subscribe());
  await act(async () => other.latest().toast({ variant: "info", title: "A" }));
  expect(titles(one)).toEqual(["A"]);
  expect(titles(other)).toEqual([]);
});

test("`toasts` holds the events as they were fired, and changes only when one arrives", async () => {
  const hook = await mountHook();
  await act(async () => hook.latest().subscribe());
  const event = { variant: "error", title: "A", type: "background" } as const;
  await act(async () => hook.latest().toast(event));
  const { toasts } = hook.latest();
  expect(toasts).toEqual([event]);
  await hook.rerender();
  // So an effect that depends on it doesn't run on every render
  expect(hook.latest().toasts).toBe(toasts);
});
