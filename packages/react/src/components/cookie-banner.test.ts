// @vitest-environment happy-dom
//
// CookieBanner is a named page region, not a dialog (ADR-0009): it renders in
// place as a `<section>` named by its title, and only its own controls close
// it. Pressing or focusing outside it doesn't, and neither does Escape. Focus
// moves only when a visitor action opens it, and when it closes with focus
// inside it. While it's shown, it pads the page so it never hides a focused
// control. happy-dom has no layout and runs no animations, so the banner's
// look, its exit animation, Tab order and the padding's size are checked in
// Chromium (packages/style/test/cookie-banner.test.mjs).
import {
  act,
  createElement,
  createRef,
  forwardRef,
  Fragment,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactElement,
} from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Button, ButtonIcon } from "./button";
import {
  CookieBanner,
  CookieBannerAction,
  CookieBannerClose,
  CookieBannerDescription,
  CookieBannerPreferences,
  CookieBannerPreferencesTrigger,
  CookieBannerTitle,
} from "./cookie-banner";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

type BannerProps = Omit<ComponentProps<typeof CookieBanner>, "children">;
type ClickHandler = (event: MouseEvent<HTMLButtonElement>) => void;

const TITLE = "This site uses cookies";

// A CookieBanner composed as the docs compose one. The default view offers
// Accept all, Reject all and Customise. The Customise view shows the
// preferences, a disabled checkbox and then the Analytics one, with Back and
// Save preferences. `title` is false for no title, or the title to render in
// place of the docs' one. `customiseTrigger` is the default view's trigger, in
// place of the docs' one; `onCustomise` applies only to the docs' one.
function banner(
  props: BannerProps = {},
  {
    title = true,
    onAccept,
    onCustomise,
    customiseTrigger,
  }: {
    title?: boolean | ReactElement;
    onAccept?: ClickHandler;
    onCustomise?: ClickHandler;
    customiseTrigger?: ReactElement;
  } = {},
) {
  return createElement(
    CookieBanner,
    props,
    title === true
      ? createElement(CookieBannerTitle, null, TITLE)
      : title || null,
    createElement(
      CookieBannerDescription,
      null,
      "We use them to improve the site. Choose which to allow.",
    ),
    createElement(
      CookieBannerPreferences,
      null,
      createElement(
        "label",
        null,
        createElement("input", {
          type: "checkbox",
          checked: true,
          disabled: true,
          readOnly: true,
        }),
        "Necessary",
      ),
      createElement(
        "label",
        null,
        createElement("input", { type: "checkbox", id: "analytics" }),
        "Analytics",
      ),
    ),
    createElement(
      CookieBannerAction,
      null,
      createElement(CookieBannerClose, { onClick: onAccept }, "Accept all"),
      createElement(CookieBannerClose, null, "Reject all"),
      // Only a handler the author passes: the trigger's props used to replace
      // its own `onClick`, so an `onClick: undefined` stopped it toggling
      customiseTrigger ??
        createElement(
          CookieBannerPreferencesTrigger,
          onCustomise ? { onClick: onCustomise } : null,
          "Customise",
        ),
    ),
    createElement(
      CookieBannerAction,
      { preferences: true },
      createElement(CookieBannerPreferencesTrigger, null, "Back"),
      createElement(CookieBannerClose, null, "Save preferences"),
    ),
  );
}

// Clicks on the page's own button, which sits outside the banner
const outsideClicks = vi.fn();

// The page frame around `bannerElement`: the banner first, then SkipLink, then
// the content, whose "Cookie settings" button calls `onSettings`
const page = (bannerElement: ReactElement, onSettings?: () => void) =>
  createElement(
    Fragment,
    null,
    bannerElement,
    createElement("a", { href: "#main", id: "skip" }, "Skip to main content"),
    createElement(
      "main",
      { id: "main" },
      createElement(
        "button",
        { id: "outside", onClick: outsideClicks },
        "Read more",
      ),
      createElement(
        "button",
        { id: "settings", onClick: onSettings },
        "Cookie settings",
      ),
    ),
  );

// The page with the banner's open state held by the page, as an app holds
// it. The banner starts `initialOpen`, and "Cookie settings" opens it.
function BannerPage({
  initialOpen = true,
  onOpenChange,
  onAccept,
}: {
  initialOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onAccept?: ClickHandler;
}) {
  const [open, setOpen] = useState(initialOpen);
  return page(
    banner(
      {
        open,
        onOpenChange: (next) => {
          onOpenChange?.(next);
          setOpen(next);
        },
      },
      { onAccept },
    ),
    () => setOpen(true),
  );
}

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  unmounts.push(async () => {
    await act(async () => root.unmount());
    container.remove();
  });
  await act(async () => root.render(element));
  return {
    rerender: (next: ReactElement) => act(async () => root.render(next)),
  };
}

// Unmounts every mounted page, the last first
async function unmountAll() {
  while (unmounts.length) await unmounts.pop()!();
}

// The inline styles of `<html>` and `<body>`, where the banner pads the page
const html = () => document.documentElement.style;
const body = () => document.body.style;

afterEach(async () => {
  await unmountAll();
  vi.restoreAllMocks();
  outsideClicks.mockClear();
  Reflect.deleteProperty(navigator, "userActivation");
  document.documentElement.removeAttribute("style");
  document.body.removeAttribute("style");
  document.body.innerHTML = "";
});

// The banner's region
const region = () => document.querySelector("section");
// Whether the banner is shown: its title is on the page
const isOpen = () =>
  [...document.querySelectorAll("h2")].some(
    (heading) => heading.textContent === TITLE,
  );
// Whether the Customise view is showing: its preferences are on the page
const showsCustomise = () => document.getElementById("analytics") !== null;
const byId = (id: string) => document.getElementById(id)!;
// The one button named `name`
function button(name: string) {
  const matches = [...document.querySelectorAll("button")].filter(
    (element) => computeAccessibleName(element) === name,
  );
  expect(matches).toHaveLength(1);
  return matches[0]!;
}

// Checks that the section's `aria-labelledby` is `heading`'s id, and that
// `getElementById` finds `heading` by it, so the section is named by its text
function expectNamedBy(heading: HTMLElement) {
  const section = region()!;
  const id = section.getAttribute("aria-labelledby");
  expect(id).not.toBeNull();
  expect(document.getElementById(id!)).toBe(heading);
  expect(computeAccessibleName(section)).toBe(TITLE);
}

// A CookieBannerTitle with `asChild` and `titleProps`, whose child is an
// `<h3>` with `headingProps`
const h3Title = (
  titleProps: Omit<ComponentProps<typeof CookieBannerTitle>, "asChild">,
  headingProps: ComponentProps<"h3">,
) =>
  createElement(
    CookieBannerTitle,
    { ...titleProps, asChild: true },
    createElement("h3", headingProps, TITLE),
  );

const click = (element: HTMLElement) => act(async () => element.click());
const focus = (element: HTMLElement) => act(async () => element.focus());

// One zero-delay timer. The Radix dialog CookieBanner used to be started
// listening for presses outside it on one, so waiting for it makes sure a
// press outside is one that would have closed the dialog.
const tick = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

// Presses `element` with the primary mouse button, dispatching what a click
// dispatches, and returns the events
async function press(element: Element) {
  const init = { bubbles: true, cancelable: true, button: 0 };
  const events = [
    new PointerEvent("pointerdown", init),
    new MouseEvent("mousedown", init),
    new PointerEvent("pointerup", init),
    new MouseEvent("mouseup", init),
    new MouseEvent("click", init),
  ];
  await act(async () => {
    for (const event of events) element.dispatchEvent(event);
  });
  return events;
}

// Presses Escape with focus on `element`, and returns the keydown
async function escape(element: Element) {
  const event = new KeyboardEvent("keydown", {
    key: "Escape",
    bubbles: true,
    cancelable: true,
  });
  await act(async () => element.dispatchEvent(event));
  return event;
}

// What the browser reports of a visitor action: `isActive` is true just after
// a click or key press. happy-dom has no `navigator.userActivation`.
function userActivation(isActive: boolean) {
  Object.defineProperty(navigator, "userActivation", {
    configurable: true,
    value: { isActive, hasBeenActive: isActive },
  });
}

describe("what it renders", () => {
  test("an open banner is a section named by its title, with no `aria-describedby`", async () => {
    await mount(page(banner({ defaultOpen: true })));
    const section = region();
    expect(section).not.toBeNull();
    expect(computeAccessibleName(section!)).toBe(TITLE);
    expect(section!.hasAttribute("aria-describedby")).toBe(false);
  });

  test("it isn't a dialog: no dialog role, no `aria-modal` and no focus guards", async () => {
    await mount(page(banner({ defaultOpen: true })));
    expect(region()).not.toBeNull();
    expect(
      document.querySelectorAll(
        '[role="dialog"], [role="alertdialog"], [aria-modal], [data-radix-focus-guard]',
      ),
    ).toHaveLength(0);
  });

  test("the rest of the page stays readable and clickable: no `aria-hidden`, `pointer-events` or scroll lock", async () => {
    const header = document.body.appendChild(document.createElement("header"));
    await mount(page(banner({ defaultOpen: true })));
    expect(region()).not.toBeNull();
    expect(header.hasAttribute("aria-hidden")).toBe(false);
    expect(
      [...document.body.children].filter((child) =>
        child.hasAttribute("aria-hidden"),
      ),
    ).toEqual([]);
    expect(document.body.style.pointerEvents).toBe("");
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
  });

  test("with no CookieBannerTitle and no name from the author, the section has no accessible name", async () => {
    await mount(page(banner({ defaultOpen: true }, { title: false })));
    const section = region();
    expect(section).not.toBeNull();
    expect(computeAccessibleName(section!)).toBe("");
    expect(section!.hasAttribute("aria-labelledby")).toBe(false);
  });

  test("an author's `aria-label` names the section", async () => {
    await mount(page(banner({ defaultOpen: true, "aria-label": "Kuki" })));
    expect(computeAccessibleName(region()!)).toBe("Kuki");
  });

  test("it renders in place, where the author puts it, before what follows it", async () => {
    await mount(page(banner({ defaultOpen: true })));
    const section = region();
    expect(section).not.toBeNull();
    expect(section!.nextElementSibling).toBe(byId("skip"));
  });

  test("its ref is the section", async () => {
    const ref = createRef<HTMLElement>();
    await mount(page(banner({ defaultOpen: true, ref })));
    expect(ref.current).not.toBeNull();
    expect(ref.current).toBe(region());
  });

  // The title's heading must render with the id in the section's
  // `aria-labelledby`. With `asChild` it's the author's own heading, whose
  // props Slot lets win, its `id` included (#213).
  describe("the title's heading names it", () => {
    beforeEach(() => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    // React logs no warning
    afterEach(async () => {
      await unmountAll();
      expect([
        ...vi.mocked(console.error).mock.calls,
        ...vi.mocked(console.warn).mock.calls,
      ]).toEqual([]);
    });

    test("with `asChild`, a heading with its own `id` keeps it, and that id names the section", async () => {
      await mount(
        page(
          banner(
            { defaultOpen: true },
            { title: h3Title({}, { id: "cookie-title" }) },
          ),
        ),
      );
      const heading = byId("cookie-title");
      expect(heading.tagName).toBe("H3");
      expectNamedBy(heading);
    });

    test("with `asChild` and an `id` on both the title and its heading, the heading's id renders and names the section", async () => {
      await mount(
        page(
          banner(
            { defaultOpen: true },
            { title: h3Title({ id: "title-id" }, { id: "heading-id" }) },
          ),
        ),
      );
      const heading = byId("heading-id");
      expect(heading.tagName).toBe("H3");
      expect(document.getElementById("title-id")).toBeNull();
      expectNamedBy(heading);
    });

    test("with `asChild` and a heading with `id={undefined}`, the heading gets an id, and it names the section", async () => {
      await mount(
        page(
          banner(
            { defaultOpen: true },
            { title: h3Title({}, { id: undefined }) },
          ),
        ),
      );
      const heading = document.querySelector("h3")!;
      expect(heading.id).not.toBe("");
      expectNamedBy(heading);
    });

    test("with `asChild` and a heading with no `id`, the heading names the section, and no `<h2>` renders", async () => {
      await mount(
        page(banner({ defaultOpen: true }, { title: h3Title({}, {}) })),
      );
      expect(document.querySelectorAll("h2")).toHaveLength(0);
      const heading = document.querySelector("h3")!;
      expectNamedBy(heading);
    });

    test("with `asChild` and an `id` on the title only, the heading gets that id, and it names the section", async () => {
      await mount(
        page(
          banner(
            { defaultOpen: true },
            { title: h3Title({ id: "title-id" }, {}) },
          ),
        ),
      );
      const heading = byId("title-id");
      expect(heading.tagName).toBe("H3");
      expectNamedBy(heading);
    });

    test("without `asChild`, an `id` on the title renders on its `<h2>` and names the section", async () => {
      await mount(
        page(
          banner(
            { defaultOpen: true },
            {
              title: createElement(
                CookieBannerTitle,
                { id: "title-id" },
                TITLE,
              ),
            },
          ),
        ),
      );
      const heading = byId("title-id");
      expect(heading.tagName).toBe("H2");
      expectNamedBy(heading);
    });

    test("when the heading's `id` changes, the section follows it, and removing the title removes `aria-labelledby`", async () => {
      const { rerender } = await mount(
        page(
          banner({ open: true }, { title: h3Title({}, { id: "first-id" }) }),
        ),
      );
      expectNamedBy(byId("first-id"));
      await rerender(
        page(
          banner({ open: true }, { title: h3Title({}, { id: "second-id" }) }),
        ),
      );
      expect(document.getElementById("first-id")).toBeNull();
      expectNamedBy(byId("second-id"));
      await rerender(page(banner({ open: true }, { title: false })));
      expect(region()!.hasAttribute("aria-labelledby")).toBe(false);
    });

    test("with `asChild`, the title's and the heading's classes, both refs and the heading's other attributes reach the one heading", async () => {
      const titleRef = createRef<HTMLHeadingElement>();
      const headingRef = createRef<HTMLHeadingElement>();
      await mount(
        page(
          banner(
            { defaultOpen: true },
            {
              title: h3Title({ ref: titleRef, className: "title-class" }, {
                ref: headingRef,
                id: "cookie-title",
                className: "heading-class",
                lang: "ms",
                "data-part": "heading",
              } as ComponentProps<"h3">),
            },
          ),
        ),
      );
      const heading = byId("cookie-title");
      expect(document.querySelectorAll("h2, h3")).toHaveLength(1);
      expect(titleRef.current).toBe(heading);
      expect(headingRef.current).toBe(heading);
      expect(heading.classList).toContain("title-class");
      expect(heading.classList).toContain("heading-class");
      expect(heading.classList).toContain("font-semibold");
      expect(heading.getAttribute("lang")).toBe("ms");
      expect(heading.getAttribute("data-part")).toBe("heading");
      expectNamedBy(heading);
    });
  });
});

describe("its own props stay out of the DOM", () => {
  // React warns about an unknown prop only the first time it meets its name,
  // so this checks the attributes as well as the warnings
  test("no element gets `open`, `modal`, `defaultOpen`, `onOpenChange` or `closeLabel`, and React warns of none", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const names = [
      "open",
      "modal",
      "defaultOpen",
      "onOpenChange",
      "closeLabel",
    ];
    await mount(
      page(
        banner({
          open: true,
          onOpenChange: () => {},
          modal: false,
          closeLabel: "Tutup",
        }),
      ),
    );
    await mount(page(banner({ defaultOpen: true, modal: true })));
    expect(document.querySelectorAll("section")).toHaveLength(2);
    expect(
      document.querySelectorAll(
        "[open], [modal], [defaultopen], [onopenchange], [closelabel]",
      ),
    ).toHaveLength(0);
    const warnings = errors.mock.calls.filter((args) =>
      names.some(
        (name) =>
          args.slice(1).some((arg) => arg === name) ||
          String(args[0]).includes(`\`${name}\``),
      ),
    );
    expect(warnings).toEqual([]);
  });
});

describe("what doesn't close it", () => {
  test("a press outside it: the banner stays open and the press reaches its target", async () => {
    const onOpenChange = vi.fn();
    await mount(createElement(BannerPage, { onOpenChange }));
    await tick();
    const events = await press(byId("outside"));
    expect(isOpen()).toBe(true);
    expect(region()?.dataset.state).toBe("open");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(outsideClicks).toHaveBeenCalledTimes(1);
    expect(events.filter((event) => event.defaultPrevented)).toEqual([]);
  });

  test("focus moving outside it: the banner stays open and focus stays outside", async () => {
    const onOpenChange = vi.fn();
    await mount(createElement(BannerPage, { onOpenChange }));
    await tick();
    await focus(button("Accept all"));
    await focus(byId("outside"));
    await tick();
    expect(isOpen()).toBe(true);
    expect(region()).not.toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(byId("outside"));
  });

  test("Escape pressed inside it", async () => {
    const onOpenChange = vi.fn();
    await mount(createElement(BannerPage, { onOpenChange }));
    await focus(button("Accept all"));
    const event = await escape(button("Accept all"));
    expect(isOpen()).toBe(true);
    expect(region()).not.toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  test("Escape pressed outside it", async () => {
    const onOpenChange = vi.fn();
    await mount(createElement(BannerPage, { onOpenChange }));
    await tick();
    await focus(byId("outside"));
    const event = await escape(byId("outside"));
    expect(isOpen()).toBe(true);
    expect(region()).not.toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });
});

describe("the view while it's open", () => {
  test("with the Customise view showing, a press outside, focus moving outside and Escape each leave it showing", async () => {
    await mount(createElement(BannerPage));
    await tick();
    await click(button("Customise"));
    expect(showsCustomise()).toBe(true);
    await press(byId("outside"));
    expect(region()).not.toBeNull();
    expect(showsCustomise()).toBe(true);
    await focus(byId("outside"));
    expect(showsCustomise()).toBe(true);
    await escape(byId("outside"));
    expect(showsCustomise()).toBe(true);
    await escape(byId("analytics"));
    expect(showsCustomise()).toBe(true);
  });
});

describe("what closes it", () => {
  test("a CookieBannerClose: its `onClick` runs, then `onOpenChange(false)` is called once", async () => {
    const calls: string[] = [];
    await mount(
      createElement(BannerPage, {
        onOpenChange: (open) => calls.push(`onOpenChange(${open})`),
        onAccept: () => calls.push("onClick"),
      }),
    );
    await click(button("Accept all"));
    expect(calls).toEqual(["onClick", "onOpenChange(false)"]);
    expect(isOpen()).toBe(false);
  });

  test("a CookieBannerClose whose `onClick` calls `preventDefault()` leaves the banner open", async () => {
    const onOpenChange = vi.fn();
    await mount(
      createElement(BannerPage, {
        onOpenChange,
        onAccept: (event) => event.preventDefault(),
      }),
    );
    await click(button("Accept all"));
    expect(isOpen()).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test("the close cross, which `closeLabel` names", async () => {
    const onOpenChange = vi.fn();
    await mount(
      page(banner({ defaultOpen: true, closeLabel: "Tutup", onOpenChange })),
    );
    await click(button("Tutup"));
    expect(isOpen()).toBe(false);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });
});

describe("the Customise view", () => {
  test("Customise shows it and focuses the first control in CookieBannerPreferences, not the close cross", async () => {
    await mount(page(banner({ defaultOpen: true })));
    await focus(button("Customise"));
    await click(button("Customise"));
    expect(showsCustomise()).toBe(true);
    expect(document.activeElement).toBe(byId("analytics"));
  });

  test("Back returns to the default view and focuses Customise", async () => {
    await mount(page(banner({ defaultOpen: true })));
    await focus(button("Customise"));
    await click(button("Customise"));
    await focus(button("Back"));
    await click(button("Back"));
    expect(showsCustomise()).toBe(false);
    expect(document.activeElement).toBe(button("Customise"));
  });

  test("after a CookieBannerClose closes the banner, the next opening shows the default view", async () => {
    await mount(createElement(BannerPage));
    await click(button("Customise"));
    await click(button("Save preferences"));
    expect(isOpen()).toBe(false);
    await click(byId("settings"));
    expect(isOpen()).toBe(true);
    expect(showsCustomise()).toBe(false);
  });

  test("after the close cross closes the banner, the next opening shows the default view", async () => {
    await mount(createElement(BannerPage));
    await click(button("Customise"));
    await click(button("Close"));
    expect(isOpen()).toBe(false);
    await click(byId("settings"));
    expect(isOpen()).toBe(true);
    expect(showsCustomise()).toBe(false);
  });

  test("after `open` is set to false, the next opening shows the default view", async () => {
    const { rerender } = await mount(page(banner({ open: true })));
    await click(button("Customise"));
    expect(showsCustomise()).toBe(true);
    await rerender(page(banner({ open: false })));
    expect(isOpen()).toBe(false);
    await rerender(page(banner({ open: true })));
    expect(isOpen()).toBe(true);
    expect(showsCustomise()).toBe(false);
  });

  test("a CookieBannerPreferencesTrigger runs its `onClick`, then toggles the view unless that called `preventDefault()`", async () => {
    const onCustomise = vi.fn();
    const { rerender } = await mount(
      page(banner({ defaultOpen: true }, { onCustomise })),
    );
    await click(button("Customise"));
    expect(onCustomise).toHaveBeenCalledTimes(1);
    expect(showsCustomise()).toBe(true);

    const prevented = vi.fn((event: MouseEvent) => event.preventDefault());
    await rerender(page(banner({ open: false })));
    await rerender(page(banner({ open: true }, { onCustomise: prevented })));
    expect(showsCustomise()).toBe(false);
    await click(button("Customise"));
    expect(prevented).toHaveBeenCalledTimes(1);
    expect(showsCustomise()).toBe(false);
  });
});

// With `asChild`, the trigger renders the author's element through Button, so
// the element looks and focuses like the trigger without `asChild`
describe("CookieBannerPreferencesTrigger with `asChild`", () => {
  // The trigger's classes without `asChild`
  async function defaultClasses() {
    await mount(page(banner({ defaultOpen: true })));
    const classes = button("Customise").className;
    await unmountAll();
    return classes;
  }

  // A trigger with `asChild` and `props`, around `child`
  const trigger = (
    child: ReactElement,
    props: Omit<
      ComponentProps<typeof CookieBannerPreferencesTrigger>,
      "asChild"
    > = {},
  ) =>
    createElement(
      CookieBannerPreferencesTrigger,
      { ...props, asChild: true },
      child,
    );

  // An open banner whose Customise trigger has `asChild` and `props`, around
  // `child`
  const customise = (
    child: ReactElement,
    props?: Parameters<typeof trigger>[1],
  ) =>
    page(
      banner(
        { defaultOpen: true },
        { customiseTrigger: trigger(child, props) },
      ),
    );

  // A plain `<button>` child
  const plainButton = () =>
    createElement("button", { type: "button" }, "Customise");

  test.each([
    ["a `<button>`", plainButton],
    ["an `<a>`", () => createElement("a", { href: "#customise" }, "Customise")],
  ])(
    "%s child gets the trigger's classes, and no `variant` or `size` attribute",
    async (_, child) => {
      const classes = await defaultClasses();
      await mount(customise(child()));
      const element = [
        ...document.querySelectorAll<HTMLElement>("button, a"),
      ].find((candidate) => candidate.textContent === "Customise")!;
      expect(element.className).toBe(classes);
      expect(element.hasAttribute("variant")).toBe(false);
      expect(element.hasAttribute("size")).toBe(false);
    },
  );

  test("a component child receives no `variant` or `size` prop", async () => {
    const classes = await defaultClasses();
    const received: Record<string, unknown>[] = [];
    const PassThrough = forwardRef<HTMLButtonElement, ComponentProps<"button">>(
      (props, ref) => {
        received.push(props);
        return createElement("button", { ...props, ref });
      },
    );
    await mount(
      customise(createElement(PassThrough, { type: "button" }, "Customise")),
    );
    expect(received.length).toBeGreaterThan(0);
    for (const props of received) {
      expect(props).not.toHaveProperty("variant");
      expect(props).not.toHaveProperty("size");
    }
    expect(button("Customise").className).toBe(classes);
  });

  test("`variant` on the trigger styles the child", async () => {
    await mount(customise(plainButton(), { variant: "primary-fill" }));
    const fill = button("Customise").className;
    await unmountAll();
    // A primary-fill Button with the trigger's own classes
    await mount(
      createElement(
        Button,
        {
          variant: "primary-fill",
          size: "medium",
          className: "w-full justify-center sm:w-auto",
        },
        "Customise",
      ),
    );
    expect(fill).toBe(button("Customise").className);
  });

  test("a ButtonIcon inside takes the medium size", async () => {
    await mount(
      customise(
        createElement(
          "button",
          { type: "button" },
          createElement(
            ButtonIcon,
            null,
            createElement("svg", { "data-testid": "icon" }),
          ),
          "Customise",
        ),
      ),
    );
    const icon = document.querySelector('[data-testid="icon"]')!;
    expect(icon.classList).toContain("h-5");
    expect(icon.classList).toContain("w-5");
  });

  test.each([
    ["a `<button>`", plainButton],
    [
      "a matching Button",
      () =>
        createElement(
          Button,
          { variant: "primary-outline", size: "medium" },
          "Customise",
        ),
    ],
  ])(
    "with %s child, a click still toggles the view, and nothing is logged",
    async (_, child) => {
      const errors = vi.spyOn(console, "error");
      await mount(customise(child()));
      await focus(button("Customise"));
      await click(button("Customise"));
      expect(showsCustomise()).toBe(true);
      expect(document.activeElement).toBe(byId("analytics"));
      await focus(button("Back"));
      await click(button("Back"));
      expect(document.activeElement).toBe(button("Customise"));
      expect(errors).not.toHaveBeenCalled();
    },
  );
});

describe("focus on open", () => {
  test("opening at mount with no visitor action leaves focus on `<body>`", async () => {
    userActivation(false);
    await mount(page(banner({ defaultOpen: true })));
    await tick();
    expect(region()).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
  });

  test("opening at mount with no visitor action leaves focus on an autofocused field", async () => {
    userActivation(false);
    const field = document.body.appendChild(document.createElement("input"));
    field.focus();
    await mount(page(banner({ defaultOpen: true })));
    await tick();
    expect(region()).not.toBeNull();
    expect(document.activeElement).toBe(field);
  });

  test("opening from a button click focuses the section, and closing returns focus to the button", async () => {
    await mount(createElement(BannerPage, { initialOpen: false }));
    const settings = byId("settings");
    await focus(settings);
    userActivation(true);
    await click(settings);
    const section = region();
    expect(section).not.toBeNull();
    expect(section!.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(section);
    await click(button("Accept all"));
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(settings);
  });
});

describe("focus on close", () => {
  test("closing from inside, with no remembered element, moves focus to the first focusable element after the banner", async () => {
    await mount(page(banner({ defaultOpen: true })));
    await focus(button("Accept all"));
    await click(button("Accept all"));
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(byId("skip"));
  });

  test("setting `open` to false with focus outside the banner leaves focus there", async () => {
    const { rerender } = await mount(page(banner({ open: true })));
    await tick();
    await focus(byId("outside"));
    await rerender(page(banner({ open: false })));
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(byId("outside"));
  });
});

describe("server rendering", () => {
  test("an open banner renders no markup", () => {
    expect(renderToStaticMarkup(banner({ open: true }))).toBe("");
  });
});

describe("the page padding that keeps a focused control in view", () => {
  // happy-dom has no layout and its ResizeObserver never calls back, so this
  // checks only that the values are set, not their size
  test("while the banner is open, `<html>`'s `scroll-padding-bottom` and `<body>`'s `padding-bottom` are set, and closing removes them", async () => {
    const { rerender } = await mount(page(banner({ open: true })));
    expect(html().getPropertyValue("scroll-padding-bottom")).not.toBe("");
    expect(body().getPropertyValue("padding-bottom")).not.toBe("");
    await rerender(page(banner({ open: false })));
    expect(html().getPropertyValue("scroll-padding-bottom")).toBe("");
    expect(body().getPropertyValue("padding-bottom")).toBe("");
  });

  // Which ToastViewport reads, to stack toasts above the banner
  test("while a banner is open, `<html>` has what it covers, until the last one closes or unmounts", async () => {
    const cover = () => html().getPropertyValue("--cookie-banner-cover");
    const first = await mount(page(banner({ open: true })));
    await mount(page(banner({ open: true })));
    expect(cover()).toBe(html().getPropertyValue("scroll-padding-bottom"));
    await first.rerender(page(banner({ open: false })));
    expect(cover()).not.toBe("");
    await unmountAll();
    expect(cover()).toBe("");
  });

  test("closing restores inline values the author set", async () => {
    html().setProperty("scroll-padding-bottom", "5px");
    body().setProperty("padding-bottom", "8px");
    const { rerender } = await mount(page(banner({ open: true })));
    // The banner sets its own, which in happy-dom measure 0px
    expect(html().getPropertyValue("scroll-padding-bottom")).not.toBe("5px");
    expect(body().getPropertyValue("padding-bottom")).not.toBe("8px");
    await rerender(page(banner({ open: false })));
    expect(html().getPropertyValue("scroll-padding-bottom")).toBe("5px");
    expect(body().getPropertyValue("padding-bottom")).toBe("8px");
  });

  test("with two banners shown, the page stays padded until both close, in either order, then goes back to the author's values", async () => {
    body().setProperty("padding-bottom", "8px");
    for (const order of [
      ["first", "second"],
      ["second", "first"],
    ]) {
      const banners = {
        first: await mount(page(banner({ open: true }))),
        second: await mount(page(banner({ open: true }))),
      };
      for (const [index, name] of order.entries()) {
        await banners[name as keyof typeof banners].rerender(
          page(banner({ open: false })),
        );
        if (index === 0)
          expect(html().getPropertyValue("scroll-padding-bottom")).not.toBe("");
      }
      expect(html().getPropertyValue("scroll-padding-bottom")).toBe("");
      expect(body().getPropertyValue("padding-bottom")).toBe("8px");
      await unmountAll();
    }
  });

  test("unmounting an open banner removes them", async () => {
    await mount(page(banner({ open: true })));
    expect(html().getPropertyValue("scroll-padding-bottom")).not.toBe("");
    await unmountAll();
    expect(html().getPropertyValue("scroll-padding-bottom")).toBe("");
    expect(body().getPropertyValue("padding-bottom")).toBe("");
  });
});
