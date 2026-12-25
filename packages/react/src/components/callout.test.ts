// @vitest-environment happy-dom
//
// Callout is a note, not an alert (ADR-0010): its root renders `role="note"`
// for every Variant, and nothing it renders is a live region, so screen
// readers read a callout in reading order and don't announce it when it
// appears. A `role` the author passes replaces the default, and an author's
// `aria-label` or `aria-labelledby` names the note.
import {
  act,
  createElement,
  createRef,
  Fragment,
  useState,
  version as reactVersion,
  type ComponentProps,
  type ReactElement,
} from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { computeAccessibleName, getRole } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { CrossIcon, InfoIcon, WarningCircleIcon, WarningIcon } from "../icons";
import { CheckCircleIcon } from "../icons/check-circle";
import { isIcon } from "../svg/icon-test-markup";
import { Button } from "./button";
import {
  Callout,
  CalloutAction,
  CalloutClose,
  CalloutContent,
  CalloutTitle,
} from "./callout";
import * as calloutModule from "./callout";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

type CalloutProps = Omit<ComponentProps<typeof Callout>, "children" | "ref">;

// Each Variant, and `variant` left out
const variants = [
  ["`variant` omitted", undefined],
  ['`variant="success"`', "success"],
  ['`variant="warning"`', "warning"],
  ['`variant="info"`', "info"],
  ['`variant="danger"`', "danger"],
] as const;

// A callout composed as the docs compose one: a title, a description and an
// action that dismisses it, with the `dismissible` cross. `ref` gets the root.
const callout = (props: CalloutProps = {}, ref = createRef<HTMLDivElement>()) =>
  createElement(
    Callout,
    { dismissible: true, ...props, ref },
    createElement(CalloutTitle, null, "Saved"),
    createElement(CalloutContent, null, "Your changes are saved."),
    createElement(
      CalloutAction,
      null,
      createElement(
        CalloutClose,
        null,
        createElement(Button, { variant: "default-outline" }, "Got it"),
      ),
    ),
  );

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would, and returns
// the container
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

// Mounts a callout with `props` and returns its root, which its ref gets
async function mountCallout(props: CalloutProps = {}) {
  const ref = createRef<HTMLDivElement>();
  await mount(callout(props, ref));
  expect(ref.current).toBeInstanceOf(HTMLDivElement);
  return ref.current!;
}

// The live-region roles, which screen readers announce when their content
// appears or changes
const liveRoles = ["alert", "status", "log"];

// Every element in `within`, `within` too, that is a live region: it has a
// live-region role, set or implicit (`getRole` reads both), or an `aria-live`
const liveRegions = (within: Element) =>
  [within, ...within.querySelectorAll("*")]
    .filter(
      (element) =>
        liveRoles.includes(getRole(element) ?? "") ||
        element.hasAttribute("aria-live"),
    )
    .map((element) => element.outerHTML);

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// No test logs an error or a warning, and nothing is left on the page
afterEach(async () => {
  while (unmounts.length) await unmounts.pop()!();
  const logged = [
    ...vi.mocked(console.error).mock.calls,
    ...vi.mocked(console.warn).mock.calls,
  ];
  vi.restoreAllMocks();
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

describe.each(variants)("Callout with %s", (_, variant) => {
  test('is a note: its root `<div>` has `role="note"`', async () => {
    const container = await mount(callout({ variant }));
    const [root, ...others] = container.children;
    expect(others).toEqual([]);
    expect(root!.tagName).toBe("DIV");
    expect(root!.getAttribute("role")).toBe("note");
    expect(getRole(root!)).toBe("note");
  });

  test("isn't a live region, and nothing in it is", async () => {
    expect(liveRegions(await mountCallout({ variant }))).toEqual([]);
  });

  test('server markup has `role="note"` on the root `<div>`, and no `role="alert"`', () => {
    const html = renderToStaticMarkup(callout({ variant }));
    const root = html.match(/^<div\s[^>]*>/)?.[0];
    expect(root).toBeDefined();
    expect(root!.match(/\srole="([^"]*)"/)?.[1]).toBe("note");
    expect(html).not.toMatch(/\srole="alert"/);
  });
});

describe("a `role` the author passes", () => {
  test.each(["alert", "status"])(
    'replaces the default: `role="%s"` lands on the root as passed',
    async (role) => {
      const root = await mountCallout({ variant: "danger", role });
      expect(root.getAttribute("role")).toBe(role);
      expect(getRole(root)).toBe(role);
    },
  );
});

describe("an author's name", () => {
  test('`aria-label="Notis"` names the note "Notis"', async () => {
    const root = await mountCallout({ "aria-label": "Notis" });
    expect(getRole(root)).toBe("note");
    expect(computeAccessibleName(root)).toBe("Notis");
  });

  test("`aria-labelledby` names the note from an element outside it", async () => {
    const ref = createRef<HTMLDivElement>();
    const container = await mount(
      createElement(
        Fragment,
        null,
        createElement("h2", { id: "callout-label" }, "Before you apply"),
        callout({ "aria-labelledby": "callout-label" }, ref),
      ),
    );
    const root = ref.current!;
    expect(root.parentElement).toBe(container);
    expect(root.contains(container.querySelector("#callout-label"))).toBe(
      false,
    );
    expect(getRole(root)).toBe("note");
    expect(computeAccessibleName(root)).toBe("Before you apply");
  });
});

describe("the parts", () => {
  test('CalloutTitle has `role="term"` and CalloutContent `role="definition"`', async () => {
    const root = await mountCallout();
    const [title, content, ...others] = root.querySelectorAll("p");
    expect(others).toEqual([]);
    expect(title!.textContent).toBe("Saved");
    expect(getRole(title!)).toBe("term");
    expect(content!.textContent).toBe("Your changes are saved.");
    expect(getRole(content!)).toBe("definition");
  });
});

// Status icons are hidden, and the title names the Variant (ADR-0013). The
// icon Callout picks by Variant, and the cross of its `dismissible` close
// button, are decoration: each `<svg>` is hidden from assistive technology,
// so nothing in a callout is an image. Callout adds nothing for the Variant;
// the author's title says it, e.g. "Ralat: Borang tidak dihantar".

// A callout titled by its Variant, as the docs title one
const titled = (props: CalloutProps = {}) =>
  createElement(
    Callout,
    props,
    createElement(CalloutTitle, null, "Ralat: Borang tidak dihantar"),
    createElement(CalloutContent, null, "Semak butiran anda dan cuba lagi."),
  );

// Puts `element`'s server markup in a container on the page, as a browser
// parses it before the page hydrates, and returns the container
async function serverRender(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  container.innerHTML = renderToStaticMarkup(element);
  unmounts.push(async () => container.remove());
  return container;
}

// The status icon each Variant draws; with `variant` omitted, `info`'s
const statusIcons = {
  success: CheckCircleIcon,
  warning: WarningCircleIcon,
  info: InfoIcon,
  danger: WarningIcon,
};

const renderings = [
  ["client-mounted", mount],
  ["server-rendered", serverRender],
] as const;

// Renders `element` with `render` and returns the callout's root
async function rootOf(
  render: (element: ReactElement) => Promise<HTMLElement>,
  element: ReactElement,
) {
  const [root, ...others] = (await render(element)).children;
  expect(others).toEqual([]);
  return root!;
}

describe.each(variants)("Callout with %s", (_, variant) => {
  describe.each(renderings)("%s", (_, render) => {
    test('its status icon, its Variant\'s, is an `<svg>` in the root with `aria-hidden="true"`', async () => {
      const root = await rootOf(render, titled({ variant }));
      const [icon, ...others] = [...root.children].filter(
        (child) => child.localName === "svg",
      );
      expect(others).toEqual([]);
      expect(isIcon(icon!, statusIcons[variant ?? "info"])).toBe(true);
      expect(icon!.getAttribute("aria-hidden")).toBe("true");
    });

    test('with `dismissible`, every `<svg>` in it is `aria-hidden="true"` or inside an element that is', async () => {
      const root = await rootOf(render, titled({ variant, dismissible: true }));
      const svgs = [...root.querySelectorAll("svg")];
      // Its Variant's status icon, and the close button's cross
      const [cross, ...otherCrosses] = svgs.filter((svg) =>
        isIcon(svg, CrossIcon),
      );
      expect(otherCrosses).toEqual([]);
      expect(cross!.closest("button")).not.toBeNull();
      const [status, ...others] = svgs.filter((svg) => svg !== cross);
      expect(others).toEqual([]);
      expect(isIcon(status!, statusIcons[variant ?? "info"])).toBe(true);
      expect(
        svgs
          .filter((svg) => !svg.closest('[aria-hidden="true"]'))
          .map((svg) => svg.outerHTML),
      ).toEqual([]);
    });

    test.each([
      [{}, "Close"],
      [{ closeLabel: "Tutup" }, "Tutup"],
    ] as const)(
      "with `dismissible` and %o, its one button is named %o",
      async (props, name) => {
        const root = await rootOf(
          render,
          titled({ variant, dismissible: true, ...props }),
        );
        expect(
          [...root.querySelectorAll("button")].map((button) => [
            getRole(button),
            computeAccessibleName(button),
          ]),
        ).toEqual([["button", name]]);
      },
    );

    test.each([false, true])(
      "with `dismissible={%s}`, it is still a note holding the title as a `term` and the content as a `definition`",
      async (dismissible) => {
        const root = await rootOf(render, titled({ variant, dismissible }));
        expect(root.getAttribute("role")).toBe("note");
        expect(getRole(root)).toBe("note");
        const [title, content, ...others] = root.querySelectorAll("p");
        expect(others).toEqual([]);
        expect(getRole(title!)).toBe("term");
        expect(title!.textContent).toBe("Ralat: Borang tidak dihantar");
        expect(getRole(content!)).toBe("definition");
        expect(content!.textContent).toBe("Semak butiran anda dan cuba lagi.");
      },
    );

    test.each([false, true])(
      "with `dismissible={%s}`, nothing in it is a live region",
      async (dismissible) => {
        const root = await rootOf(render, titled({ variant, dismissible }));
        expect(liveRegions(root)).toEqual([]);
      },
    );

    test("Callout adds nothing for the Variant: no text, and no attribute but its class and role", async () => {
      const root = await rootOf(render, titled({ variant }));
      expect(root.textContent).toBe(
        "Ralat: Borang tidak dihantarSemak butiran anda dan cuba lagi.",
      );
      expect(root.getAttributeNames().sort()).toEqual(["class", "role"]);
    });
  });
});

describe("the shared icons", () => {
  // Callout hides its own copies; an icon an author imports is unchanged
  test.each([
    ["CheckCircleIcon", CheckCircleIcon],
    ["WarningCircleIcon", WarningCircleIcon],
    ["InfoIcon", InfoIcon],
    ["WarningIcon", WarningIcon],
    ["CrossIcon", CrossIcon],
  ])("%s rendered on its own has no `aria-hidden`", (_, Icon) => {
    const html = renderToStaticMarkup(createElement(Icon));
    expect(html).toMatch(/^<svg\s/);
    expect(html).not.toContain("aria-hidden");
  });
});

test("the callout module's exports are unchanged", () => {
  expect(Object.keys(calloutModule).sort()).toEqual([
    "Callout",
    "CalloutAction",
    "CalloutClose",
    "CalloutContent",
    "CalloutTitle",
  ]);
});

// Focus after a dismissal (#310, ADR-0019). The cross and a CalloutClose
// dismiss the callout, which removes the control that had focus. Once the
// callout is gone, focus goes to the first element Tab reaches after the
// callout's place, else the last one before it. Inside a dialog only the
// dialog's own elements count, else the dialog itself takes focus. With
// nothing to take it, focus stays on `<body>`. Focus that something else has
// moved by then stays where it was put, and a dismissal with focus outside
// the callout leaves focus alone.

// The callout's dismissing controls, as the `callout` helper renders them
const dismissers = [
  [
    "the `dismissible` cross",
    () => document.querySelector<HTMLButtonElement>('[role="note"] > button')!,
  ],
  [
    "a CalloutClose",
    () =>
      [
        ...document.querySelectorAll<HTMLButtonElement>('[role="note"] button'),
      ].find((button) => button.textContent === "Got it")!,
  ],
] as const;

// A page around `element`: a "Before" and an "After" button, either left out
const page = (
  element: ReactElement,
  { before = true, after = true }: { before?: boolean; after?: boolean } = {},
) =>
  createElement(
    Fragment,
    null,
    before && createElement("button", { id: "before" }, "Before"),
    element,
    after && createElement("button", { id: "after" }, "After"),
  );

const byId = (id: string) => document.getElementById(id);

// Focuses `button` and presses it, as Tab then Enter or Space does, or as a
// click does after its `mousedown` focuses it
async function press(button: HTMLButtonElement) {
  await act(async () => button.focus());
  expect(document.activeElement).toBe(button);
  await act(async () => button.click());
}

// A Callout whose `onDismiss` unmounts it, swapped for `replacement` if given
function Unmounting({ replacement }: { replacement?: ReactElement }) {
  const [shown, setShown] = useState(true);
  return shown
    ? callout({ onDismiss: () => setShown(false) })
    : (replacement ?? null);
}

describe.each(dismissers)("dismissing with %s", (_, dismisser) => {
  test("moves focus to the first control after the callout", async () => {
    await mount(page(callout()));
    await press(dismisser());
    expect(document.querySelector('[role="note"]')).toBeNull();
    expect(document.activeElement).toBe(byId("after"));
  });

  test("with no control after it, moves focus to the last control before it", async () => {
    await mount(
      page(
        createElement(
          Fragment,
          null,
          createElement("a", { id: "link", href: "#here" }, "Here"),
          callout(),
        ),
        { after: false },
      ),
    );
    await press(dismisser());
    expect(document.activeElement).toBe(byId("link"));
  });

  test("skips elements Tab doesn't reach", async () => {
    await mount(
      page(
        createElement(
          Fragment,
          null,
          callout(),
          createElement("button", { disabled: true }, "Disabled"),
          createElement("div", { tabIndex: -1 }, "Script focus only"),
          createElement("span", null, "Text"),
        ),
      ),
    );
    await press(dismisser());
    expect(document.activeElement).toBe(byId("after"));
  });

  test("with no other control on the page, leaves focus on `<body>`", async () => {
    await mount(page(callout(), { before: false, after: false }));
    await press(dismisser());
    expect(document.querySelector('[role="note"]')).toBeNull();
    expect(document.activeElement).toBe(document.body);
  });

  test("leaves focus where an `onDismiss` that moves it put it", async () => {
    await mount(
      page(
        createElement(
          Fragment,
          null,
          callout({ onDismiss: () => byId("heading")!.focus() }),
          createElement("h2", { id: "heading", tabIndex: -1 }, "Heading"),
        ),
      ),
    );
    await press(dismisser());
    expect(document.activeElement).toBe(byId("heading"));
  });

  test("moves focus after the callout when `onDismiss` unmounts the Callout", async () => {
    await mount(page(createElement(Unmounting)));
    await press(dismisser());
    expect(document.querySelector('[role="note"]')).toBeNull();
    expect(document.activeElement).toBe(byId("after"));
  });

  test("moves focus to what `onDismiss` puts in the callout's place", async () => {
    await mount(
      page(
        createElement(Unmounting, {
          replacement: createElement("button", { id: "show" }, "Show Callout"),
        }),
      ),
    );
    await press(dismisser());
    expect(document.activeElement).toBe(byId("show"));
  });

  test("in a dialog, moves focus to the dialog's own control, not one outside it", async () => {
    await mount(
      page(
        createElement(
          "div",
          { role: "dialog", tabIndex: -1, id: "dialog" },
          createElement("button", { id: "inside" }, "Inside"),
          callout(),
        ),
      ),
    );
    await press(dismisser());
    expect(document.activeElement).toBe(byId("inside"));
  });

  test("in a dialog with no other control, moves focus to the dialog", async () => {
    await mount(
      page(
        createElement(
          "div",
          { role: "dialog", tabIndex: -1, id: "dialog" },
          callout(),
        ),
      ),
    );
    await press(dismisser());
    expect(document.activeElement).toBe(byId("dialog"));
  });

  test("in an alertdialog, moves focus to the alertdialog's own control", async () => {
    await mount(
      page(
        createElement(
          "div",
          { role: "alertdialog", tabIndex: -1 },
          callout(),
          createElement("button", { id: "inside" }, "Inside"),
        ),
      ),
    );
    await press(dismisser());
    expect(document.activeElement).toBe(byId("inside"));
  });

  test("with focus outside the callout, leaves focus where it is", async () => {
    await mount(page(callout()));
    const before = byId("before")!;
    await act(async () => before.focus());
    await act(async () => dismisser().click());
    expect(document.querySelector('[role="note"]')).toBeNull();
    expect(document.activeElement).toBe(before);
  });

  test("moves focus without scrolling the page", async () => {
    await mount(page(callout()));
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    await press(dismisser());
    const after = byId("after")!;
    expect(document.activeElement).toBe(after);
    const calls = focus.mock.contexts
      .map((element, i) => [element, focus.mock.calls[i]![0]] as const)
      .filter(([element]) => element === after);
    expect(calls).toEqual([[after, { preventScroll: true }]]);
  });
});

describe("the root's ref, with dismissal moving focus", () => {
  test("an object ref gets the root, then `null` once the callout is dismissed", async () => {
    const ref = createRef<HTMLDivElement>();
    await mount(page(callout({}, ref)));
    const root = ref.current;
    expect(root).toBeInstanceOf(HTMLDivElement);
    await press(dismissers[0][1]());
    expect(ref.current).toBeNull();
  });

  test("a callback ref gets the root, then `null` once the callout is dismissed", async () => {
    const calls: (HTMLDivElement | null)[] = [];
    await mount(
      page(
        createElement(
          Callout,
          { dismissible: true, ref: (node) => void calls.push(node) },
          "Saved",
        ),
      ),
    );
    const root = document.querySelector('[role="note"]');
    expect(calls).toEqual([root]);
    await press(dismissers[0][1]());
    expect(calls).toEqual([root, null]);
    expect(document.activeElement).toBe(byId("after"));
  });

  // React 18 doesn't run a cleanup a callback ref returns
  test.skipIf(!reactVersion.startsWith("19."))(
    "runs the cleanup a callback ref returns on dismissal, in place of a call with `null`",
    async () => {
      const calls: (HTMLDivElement | null)[] = [];
      const cleanup = vi.fn();
      await mount(
        page(
          createElement(
            Callout,
            {
              dismissible: true,
              ref: (node: HTMLDivElement | null) => {
                calls.push(node);
                return cleanup;
              },
            },
            "Saved",
          ),
        ),
      );
      const root = document.querySelector('[role="note"]');
      expect(calls).toEqual([root]);
      await press(dismissers[0][1]());
      expect(cleanup).toHaveBeenCalledTimes(1);
      expect(calls).toEqual([root]);
      expect(document.activeElement).toBe(byId("after"));
    },
  );
});

describe("an `onClick` with CalloutClose (#497)", () => {
  // Presses a CalloutClose given `close`, around a button given `child`.
  // Each is a function of `log`, which the handlers log their calls to.
  // Returns the calls, `onDismiss`'s too, and whether the callout stays.
  type Handlers = (log: (call: string) => void) => {
    onClick?: ((event: { preventDefault(): void }) => void) | undefined;
  };
  async function pressClose(close: Handlers, child: Handlers = () => ({})) {
    const calls: string[] = [];
    const log = (call: string) => calls.push(call);
    await mount(
      createElement(
        Callout,
        { onDismiss: () => log("dismiss") },
        createElement(
          CalloutClose,
          close(log),
          createElement("button", { type: "button", ...child(log) }, "Got it"),
        ),
      ),
    );
    await press(document.querySelector<HTMLButtonElement>("button")!);
    return { calls, stays: !!document.querySelector('[role="note"]') };
  }
  const handler =
    (name: string, prevent = false): Handlers =>
    (log) => ({
      onClick: (event) => {
        log(name);
        if (prevent) event.preventDefault();
      },
    });

  test("on both runs the child's, then the part's, then dismisses once", async () => {
    expect(await pressClose(handler("part"), handler("child"))).toEqual({
      calls: ["child", "part", "dismiss"],
      stays: false,
    });
  });

  test("of `undefined` still dismisses", async () => {
    expect(await pressClose(() => ({ onClick: undefined }))).toEqual({
      calls: ["dismiss"],
      stays: false,
    });
  });

  test("that calls `preventDefault()` keeps the callout, on the part or its child", async () => {
    expect(await pressClose(handler("part", true))).toEqual({
      calls: ["part"],
      stays: true,
    });
    while (unmounts.length) await unmounts.pop()!();
    expect(await pressClose(() => ({}), handler("child", true))).toEqual({
      calls: ["child"],
      stays: true,
    });
  });
});
