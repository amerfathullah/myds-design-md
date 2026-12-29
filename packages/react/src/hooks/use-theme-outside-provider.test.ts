// @vitest-environment happy-dom
/**
 * `useTheme()` and `useContext(ThemeContext)` outside every ThemeProvider and
 * ThemeContext.Provider: ThemeContext has no default, so `useTheme()` throws
 * (#120). theme-switch-outside-provider.test.ts covers ThemeSwitch.
 */
import {
  act,
  createElement,
  useContext,
  type ContextType,
  type FunctionComponent,
} from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ThemeContext, ThemeProvider, useTheme } from "./use-theme";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Server-renders `component`, or mounts it and unmounts it again
const renders = {
  "a server render": async (component: FunctionComponent) => {
    renderToString(createElement(component));
  },
  "a client mount": async (component: FunctionComponent) => {
    const root = createRoot(document.createElement("div"));
    try {
      await act(async () => root.render(createElement(component)));
    } finally {
      await act(async () => root.unmount());
    }
  },
};
const everyRender = Object.entries(renders);

// React logs what a render throws, which these tests expect
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each(everyRender)("outside every provider, in %s", (_, render) => {
  test("useTheme() throws an Error that names ThemeProvider", async () => {
    const error = await render(() => {
      useTheme();
      return null;
    }).then(
      () => undefined,
      (thrown: unknown) => thrown,
    );

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toMatch(
      /^useTheme must be used within a ThemeProvider/,
    );
  });

  test("useContext(ThemeContext) is undefined", async () => {
    const seen: ContextType<typeof ThemeContext>[] = [];
    await render(() => {
      seen.push(useContext(ThemeContext));
      return null;
    });

    expect(seen.length).toBeGreaterThan(0);
    expect(seen.filter((value) => value !== undefined)).toEqual([]);
  });
});

describe.each(everyRender)("inside a provider, in %s", (_, render) => {
  test("useTheme() returns ThemeProvider's value", async () => {
    let seen: ReturnType<typeof useTheme> | undefined;
    const Probe = () => {
      seen = useTheme();
      return null;
    };
    await render(() =>
      createElement(ThemeProvider, {
        defaultTheme: "dark",
        children: createElement(Probe),
      }),
    );

    expect(seen).toEqual({
      theme: "dark",
      setTheme: expect.any(Function),
      defaultTheme: "dark",
    });
  });

  test("useTheme() returns the value ThemeContext.Provider is fed", async () => {
    const value = { theme: "dark", setTheme: () => {}, defaultTheme: "light" };
    let seen: ReturnType<typeof useTheme> | undefined;
    const Probe = () => {
      seen = useTheme();
      return null;
    };
    await render(() =>
      createElement(ThemeContext.Provider, { value }, createElement(Probe)),
    );

    expect(seen).toBe(value);
  });
});
