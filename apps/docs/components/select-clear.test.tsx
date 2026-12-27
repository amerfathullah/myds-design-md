// The Select pages' Clear button works by keyboard, and doesn't drop focus as
// it hides itself (#547)
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { SelectClearExample } from "./select-clear";

let root: Root;
const trigger = () => document.querySelector<HTMLElement>("[role=combobox]")!;
const focused = () => document.activeElement;

// The elements Tab reaches, in order. happy-dom doesn't move focus on Tab, or
// press a focused button on Enter, so these do what the browser does.
const tabStops = () =>
  [...document.querySelectorAll<HTMLElement>("button, a, input, [tabindex]")]
    .filter((element) => element.tabIndex >= 0)
    .filter((element) => !element.closest("[aria-hidden=true], :disabled"));
const tab = () =>
  act(async () => {
    const stops = tabStops();
    stops[stops.indexOf(focused() as HTMLElement) + 1]!.focus();
  });
const enter = () =>
  act(async () => {
    const button = focused() as HTMLButtonElement;
    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    if (button.dispatchEvent(event)) button.click();
  });

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.spyOn(console, "error").mockImplementation(() => {});
  root = createRoot(document.body.appendChild(document.createElement("div")));
});

afterEach(async () => {
  await act(async () => root.unmount());
  const logged = vi.mocked(console.error).mock.calls;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
  expect(logged).toEqual([]);
});

test.each([
  ["eng", "Fruit", "Clear", "Clear fruit"],
  ["bm", "Buah", "Kosongkan", "Kosongkan buah"],
] as const)(
  "%s: Clear empties the selection, hides, and focuses the trigger",
  async (lang, label, text, name) => {
    await act(async () => root.render(<SelectClearExample lang={lang} />));
    expect(trigger().textContent).toBe(`${label}2`);

    await tab();
    expect(focused()).toBe(trigger());
    await tab();
    const clear = focused()!;
    expect(clear.textContent).toBe(text);
    expect(clear.getAttribute("aria-label")).toBe(name);

    await enter();
    expect(trigger().textContent).toBe(`${label}0`);
    expect(clear.isConnected).toBe(false);
    expect(focused()).toBe(trigger());
  },
);
