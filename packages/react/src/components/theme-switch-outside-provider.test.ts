// @vitest-environment happy-dom
/**
 * ThemeSwitch throws `useTheme`'s error outside every ThemeProvider and
 * ThemeContext.Provider (#120), and switches the theme inside either one.
 * use-theme-outside-provider.test.ts covers `useTheme` itself.
 */
import { act, createElement, useState, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ThemeContext, ThemeProvider } from "../hooks/use-theme";
import { ThemeSwitch } from "./theme-switch";
import { shows } from "./theme-switch-shown";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const forms = ["toggle", "select"] as const;
type Form = (typeof forms)[number];

const MESSAGE = /^useTheme must be used within a ThemeProvider/;

// `<html>`'s classes, sorted
const classes = () => [...document.documentElement.classList].sort();

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, and returns the container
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

async function click(element: Element | null | undefined) {
  if (!element) throw new Error("There is nothing to click");
  await act(async () => (element as HTMLElement).click());
}

// Switches to Dark: a click on the toggle, or a pick from the select's list,
// which portals into `<body>`
async function switchToDark(as: Form, container: ParentNode) {
  if (as === "toggle") return click(container.querySelector("button"));
  await click(container.querySelector('[role="combobox"]'));
  await click(
    [...document.querySelectorAll('[role="option"]')].find(
      (option) => option.textContent === "Dark",
    ),
  );
}

// The theme a ThemeSwitch shows: the toggle's name, or the select's text
function shown(as: Form, container: HTMLElement) {
  const { name, text } = shows(as, container);
  return as === "toggle" ? name : text;
}

beforeEach(() => {
  document.documentElement.className = "";
  localStorage.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  vi.restoreAllMocks();
});

describe.each(forms)("ThemeSwitch as %s, outside every provider", (as) => {
  test("throws useTheme's error in a server render", () => {
    expect(() => renderToString(createElement(ThemeSwitch, { as }))).toThrow(
      MESSAGE,
    );
  });

  test("throws useTheme's error on a client mount", async () => {
    await expect(mount(createElement(ThemeSwitch, { as }))).rejects.toThrow(
      MESSAGE,
    );
  });
});

// None of these logs anything
describe.each(forms)("ThemeSwitch as %s, inside a provider", (as) => {
  afterEach(() => {
    expect(vi.mocked(console.error).mock.calls).toEqual([]);
    expect(vi.mocked(console.warn).mock.calls).toEqual([]);
  });

  test("switches ThemeProvider's theme", async () => {
    const container = await mount(
      createElement(ThemeProvider, null, createElement(ThemeSwitch, { as })),
    );
    expect(shown(as, container)).toBe("Light");
    expect(classes()).toEqual(["light"]);

    await switchToDark(as, container);

    expect(shown(as, container)).toBe("Dark");
    expect(classes()).toEqual(["dark"]);
  });

  test("switches the theme that feeds ThemeContext.Provider", async () => {
    // Another theme library's state, as the docs' ThemeBridge feeds it
    const Bridge = () => {
      const [theme, setTheme] = useState("light");
      return createElement(
        ThemeContext.Provider,
        { value: { theme, setTheme, defaultTheme: "light" } },
        createElement(ThemeSwitch, { as }),
      );
    };
    const container = await mount(createElement(Bridge));
    expect(shown(as, container)).toBe("Light");

    await switchToDark(as, container);

    expect(shown(as, container)).toBe("Dark");
    // The library's own ThemeProvider isn't there to touch `<html>`
    expect(classes()).toEqual([]);
  });
});
