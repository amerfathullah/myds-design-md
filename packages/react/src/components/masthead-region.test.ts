// @vitest-environment happy-dom
//
// The Masthead is a page region named by its MastheadTitle (#419, ADR-0023).
// The title registers its id in the browser, so server markup has no default
// region, and nothing the library adds is ever a region with no name. A name
// or a role the author passes wins.
import {
  act,
  createElement,
  createRef,
  StrictMode,
  type ComponentProps,
  type ReactElement,
} from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Masthead, MastheadHeader, MastheadTitle } from "./masthead";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

const consoleMethods = ["error", "warn", "log", "info"] as const;

beforeEach(() => {
  for (const method of consoleMethods)
    vi.spyOn(console, method).mockImplementation(() => {});
});

// No test logs anything, React's warnings and errors included, and nothing
// is left on the page
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  const logged = consoleMethods.flatMap((method) =>
    vi.mocked(console[method]).mock.calls.map((call) => [method, ...call]),
  );
  vi.restoreAllMocks();
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

const text = "Portal Rasmi Kerajaan Malaysia";

const title = (props: ComponentProps<typeof MastheadTitle> = {}) =>
  createElement(
    MastheadHeader,
    null,
    createElement(MastheadTitle, props, text),
  );

const masthead = (
  props: ComponentProps<typeof Masthead> = {},
  children: ReactElement | null = title(),
) => createElement(Masthead, props, children);

// What assistive technology gets from the Masthead's element in `container`:
// its role and its name, each null if it has none
function read(container: HTMLElement) {
  const element = container.querySelector("#masthead")!;
  return {
    role: element.getAttribute("role"),
    name: computeAccessibleName(element) || null,
  };
}

// Server-renders `tree`, reads it as a visitor without JavaScript gets it,
// then hydrates it with no recoverable error, such as a mismatch
async function serverThenHydrate(tree: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  container.innerHTML = renderToString(tree);
  const server = container.querySelector("#masthead") && read(container);
  const recovered: unknown[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  await act(async () => {
    root = hydrateRoot(container, tree, {
      onRecoverableError: (error) => void recovered.push(error),
    });
  });
  unmounts.push(async () => {
    await act(async () => root!.unmount());
    container.remove();
  });
  expect(recovered).toEqual([]);
  return {
    container,
    server,
    rerender: (next: ReactElement) => act(async () => root!.render(next)),
  };
}

const none = { role: null, name: null };
const named = { role: "region", name: text };

describe("with no role or name from the author", () => {
  test.each<[string, ReactElement]>([
    ["its MastheadTitle", masthead()],
    [
      "its MastheadTitle, in Strict Mode",
      createElement(StrictMode, null, masthead()),
    ],
    ["a MastheadTitle with its own id", masthead({}, title({ id: "tajuk" }))],
  ])(
    "is a region named by %s once hydrated, and has no role before",
    async (_, tree) => {
      const { container, server } = await serverThenHydrate(tree);
      expect(server).toEqual(none);
      expect(read(container)).toEqual(named);
    },
  );

  test("keeps the id the author gives MastheadTitle", async () => {
    const { container } = await serverThenHydrate(
      masthead({}, title({ id: "tajuk" })),
    );
    expect(container.querySelector("p")!.id).toBe("tajuk");
  });

  // Such as a translation that hasn't loaded yet
  test.each([undefined, null, false, ""])(
    "has no role and no name while its MastheadTitle's children are %j",
    async (children) => {
      const tree = (inside: typeof children | string) =>
        masthead({}, createElement(MastheadTitle, null, inside));
      const { container, rerender } = await serverThenHydrate(tree(children));
      expect(read(container)).toEqual(none);
      await rerender(tree(text));
      expect(read(container)).toEqual(named);
      await rerender(tree(children));
      expect(read(container)).toEqual(none);
    },
  );

  test("has no role and no name without a MastheadTitle", async () => {
    const { container, server } = await serverThenHydrate(masthead({}, null));
    expect(server).toEqual(none);
    expect(read(container)).toEqual(none);
  });
});

describe("with a role or a name from the author", () => {
  type Read = ReturnType<typeof read>;
  const own = "Laman web rasmi kerajaan";
  const recipe = masthead(
    { role: "region", "aria-labelledby": "masthead-title" },
    title({ id: "masthead-title" }),
  );
  test.each<[string, ReactElement, { server: Read; hydrated: Read }]>([
    [
      "the documented recipe names it in server markup too",
      recipe,
      { server: named, hydrated: named },
    ],
    [
      "an `aria-label` names it, not the title",
      masthead({ "aria-label": own }),
      {
        server: { role: "region", name: own },
        hydrated: { role: "region", name: own },
      },
    ],
    [
      "an `aria-label` makes it a region without a title",
      masthead({ "aria-label": own }, null),
      {
        server: { role: "region", name: own },
        hydrated: { role: "region", name: own },
      },
    ],
    [
      "an `aria-labelledby` makes it a region named by what it points at",
      masthead(
        { "aria-labelledby": "own" },
        createElement("p", { id: "own" }, own),
      ),
      {
        server: { role: "region", name: own },
        hydrated: { role: "region", name: own },
      },
    ],
    [
      "an `aria-labelledby` names it by what it points at, not by its title",
      masthead(
        { "aria-labelledby": "own" },
        createElement(
          "div",
          null,
          title(),
          createElement("p", { id: "own" }, own),
        ),
      ),
      {
        server: { role: "region", name: own },
        hydrated: { role: "region", name: own },
      },
    ],
    [
      "`region` alone still takes the title's name",
      masthead({ role: "region" }),
      { server: { role: "region", name: null }, hydrated: named },
    ],
    [
      "`region` alone, without a title, stays as the author wrote it",
      masthead({ role: "region" }, null),
      {
        server: { role: "region", name: null },
        hydrated: { role: "region", name: null },
      },
    ],
    [
      "`none` opts out of the role and the name",
      masthead({ role: "none" }),
      {
        server: { role: "none", name: null },
        hydrated: { role: "none", name: null },
      },
    ],
    [
      "another role takes only a name the author passes",
      masthead({ role: "group", "aria-label": own }),
      {
        server: { role: "group", name: own },
        hydrated: { role: "group", name: own },
      },
    ],
    [
      "another role takes no name from the title",
      masthead({ role: "group" }),
      {
        server: { role: "group", name: null },
        hydrated: { role: "group", name: null },
      },
    ],
    [
      "`undefined` props, as a wrapper passes, count as not passed",
      masthead(
        {
          role: undefined,
          "aria-label": undefined,
          "aria-labelledby": undefined,
        },
        title({ id: undefined }),
      ),
      { server: none, hydrated: named },
    ],
  ])("%s", async (_, tree, expected) => {
    const { container, server } = await serverThenHydrate(tree);
    expect({ server, hydrated: read(container) }).toEqual(expected);
  });

  // `aria-labelledby` would win over the author's `aria-label`, and a role of
  // its own, such as `none`, ignores or refuses a name
  test.each<[string, ComponentProps<typeof Masthead>]>([
    ["an `aria-label`", { "aria-label": own }],
    ["`none`", { role: "none" }],
  ])("%s leaves no `aria-labelledby` behind", async (_, props) => {
    const { container } = await serverThenHydrate(masthead(props));
    expect(
      container.querySelector("#masthead")!.hasAttribute("aria-labelledby"),
    ).toBe(false);
  });
});

describe("as its MastheadTitle changes", () => {
  test("stops being a region when the title goes, and is one again when it's back", async () => {
    const { container, rerender } = await serverThenHydrate(masthead());
    expect(read(container)).toEqual(named);
    await rerender(masthead({}, null));
    expect(read(container)).toEqual(none);
    expect(
      container.querySelector("#masthead")!.hasAttribute("aria-labelledby"),
    ).toBe(false);
    await rerender(masthead());
    expect(read(container)).toEqual(named);
  });

  test("follows the title's id", async () => {
    const { container, rerender } = await serverThenHydrate(masthead());
    await rerender(masthead({}, title({ id: "tajuk" })));
    expect(container.querySelector("p")!.id).toBe("tajuk");
    expect(read(container)).toEqual(named);
    await rerender(masthead({}, title()));
    expect(read(container)).toEqual(named);
  });

  test("names two Mastheads on one page each by its own title", async () => {
    const { container } = await serverThenHydrate(
      createElement(
        "div",
        null,
        masthead(),
        masthead(
          { id: "masthead-2" },
          createElement(MastheadTitle, null, "Portal kedua"),
        ),
      ),
    );
    expect(read(container)).toEqual(named);
    expect(computeAccessibleName(container.querySelector("#masthead-2")!)).toBe(
      "Portal kedua",
    );
  });
});

test("a MastheadTitle outside a Masthead still renders its text", async () => {
  const { container } = await serverThenHydrate(title());
  expect(container.querySelector("p")!.textContent).toBe(text);
});

test("the region is the element Masthead's ref gets", async () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = await serverThenHydrate(masthead({ ref }));
  expect(ref.current).toBe(container.querySelector("[role=region]"));
});
