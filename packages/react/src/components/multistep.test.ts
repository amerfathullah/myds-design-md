// @vitest-environment happy-dom
//
// What Multistep tells people about each step, and the ways back it offers.
// The style package's multistep.test.mjs checks its layout in Chromium.
import {
  act,
  createElement,
  createRef,
  Fragment,
  useState,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
} from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { computeAccessibleDescription } from "dom-accessibility-api";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import {
  Multistep,
  MultistepDescription,
  MultistepItem,
  MultistepTitle,
} from "./multistep";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
const container = document.createElement("div");

// Server-renders `element`, then hydrates it on the page
async function hydrate(element: ReactNode) {
  document.body.append(container);
  container.innerHTML = renderToString(element);
  await act(async () => {
    root = hydrateRoot(container, element);
  });
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
// Nothing logs an error or a warning, a hydration mismatch included
afterEach(async () => {
  await act(async () => root?.unmount());
  container.remove();
  const logged = [
    ...vi.mocked(console.error).mock.calls,
    ...vi.mocked(console.warn).mock.calls,
  ];
  vi.restoreAllMocks();
  expect(logged).toEqual([]);
});

const step = (title: string, props = {}) =>
  createElement(
    MultistepItem,
    { key: title, ...props },
    createElement(MultistepTitle, null, title),
  );
const steps = () => [...container.querySelectorAll("ol > li")];
// What a screen reader reads of an element: its text, less what's hidden
function read(element: Element) {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll("[aria-hidden=true]").forEach((part) => part.remove());
  return [...copy.querySelectorAll("*")]
    .filter(({ childElementCount }) => childElementCount === 0)
    .map(({ textContent }) => textContent)
    .filter(Boolean);
}

test("tells the current step from those before and after it", async () => {
  await hydrate(
    createElement(Multistep, { current: 2 }, [
      step("Account"),
      step("Details"),
      step("Review"),
    ]),
  );
  expect(steps().map((item) => item.getAttribute("aria-current"))).toEqual([
    null,
    "step",
    null,
  ]);
  expect(steps().map(read)).toEqual([
    ["Account", "Completed"],
    ["Step 2 of 3", "Details"],
    ["Review"],
  ]);
});

test("counts the steps shown, in fragments too", async () => {
  await hydrate(
    createElement(
      Multistep,
      { current: 3 },
      step("Account"),
      false,
      createElement(Fragment, null, step("Company"), null, step("Details")),
      step("Review"),
    ),
  );
  expect(steps().map((item) => item.firstElementChild!.textContent)).toEqual(
    // The steps before the current one have a tick for their number
    ["", "", "3", "4"],
  );
  expect(read(steps()[2]!)).toEqual(["Step 3 of 4", "Details"]);
});

const titled = (title: string, props: ComponentProps<typeof MultistepTitle>) =>
  createElement(
    MultistepItem,
    { key: title },
    createElement(MultistepTitle, props, props.children ?? title),
  );

test("only a step before the current one links back", async () => {
  const onClick = vi.fn();
  await hydrate(
    createElement(
      Multistep,
      { current: 2 },
      ["Account", "Details", "Review"].map((title) =>
        titled(title, { href: `#${title}`, onClick }),
      ),
    ),
  );
  const links = [...container.querySelectorAll("a")];
  expect(links.map((link) => link.getAttribute("href"))).toEqual(["#Account"]);
  expect(computeAccessibleDescription(links[0]!)).toBe("Completed");
  // The others are plain text, which does nothing when pressed
  expect(container.querySelectorAll("[href]")).toHaveLength(1);
  const details = steps()[1]!.querySelector("span")!;
  expect(details.textContent).toBe("Details");
  await act(async () => details.click());
  expect(onClick).not.toHaveBeenCalled();
});

// A form that keeps its step itself, with a button for each way back
function Form() {
  const [current, setCurrent] = useState(3);
  return createElement(
    "div",
    null,
    createElement(
      Multistep,
      { current },
      ["Account", "Details", "Review"].map((title, index) =>
        titled(title, {
          asChild: true,
          children: createElement(
            "button",
            { type: "button", onClick: () => setCurrent(index + 1) },
            title,
          ),
        }),
      ),
    ),
    createElement("input"),
  );
}

test("a button goes back, and gives focus to what follows as it becomes text", async () => {
  await hydrate(createElement(Form));
  const buttons = () =>
    [...container.querySelectorAll("button")].map(
      ({ textContent }) => textContent,
    );
  expect(buttons()).toEqual(["Account", "Details"]);
  const details = container.querySelectorAll("button")[1]!;
  details.focus();
  await act(async () => details.click());
  expect(buttons()).toEqual(["Account"]);
  expect(read(steps()[1]!)).toEqual(["Step 2 of 3", "Details"]);
  // Not to <body> (ADR-0019)
  expect(document.activeElement).toBe(container.querySelector("input"));
});

test("focus stays on a link back as a step is added before it", async () => {
  const flow = (company: boolean) =>
    createElement(
      Multistep,
      { current: 4 },
      titled("Account", { href: "#account" }),
      company && titled("Company", { href: "#company" }),
      createElement(Fragment, null, titled("Details", { href: "#details" })),
      createElement(Fragment, null, titled("Documents", { href: "#docs" })),
      titled("Review", {}),
    );
  await hydrate(flow(false));
  const link = container.querySelector<HTMLElement>("[href='#details']")!;
  link.focus();
  await act(async () => root!.render(flow(true)));
  expect(steps()).toHaveLength(5);
  expect(document.activeElement).toBe(link);
});

test("focus isn't moved when the app removes the steps some other way", async () => {
  const page = (shown: boolean) =>
    createElement(
      "div",
      null,
      shown &&
        createElement(
          Multistep,
          { current: 2 },
          titled("Account", { href: "#account" }),
          titled("Review", {}),
        ),
      createElement("input"),
    );
  await hydrate(page(true));
  container.querySelector("a")!.focus();
  await act(async () => root!.render(page(false)));
  expect(document.activeElement).toBe(document.body);
});

test("an invalid step says so, in place of being completed", async () => {
  await hydrate(
    createElement(Multistep, { current: 3 }, [
      createElement(
        MultistepItem,
        { key: 1, invalid: true },
        createElement(MultistepTitle, { href: "#account" }, "Account"),
      ),
      step("Details"),
      step("Documents", { invalid: true }),
      step("Review", { invalid: false }),
    ]),
  );
  expect(steps().map(read)).toEqual([
    ["Account", "Error"],
    ["Details", "Completed"],
    ["Step 3 of 4", "Documents", "Error"],
    ["Review"],
  ]);
  const link = container.querySelector("a")!;
  expect(computeAccessibleDescription(link)).toBe("Error");
  // A person who can't tell its colour sees an icon, not a number
  expect(steps().map((item) => Boolean(item.querySelector("svg")))).toEqual([
    true,
    true,
    true,
    false,
  ]);
});

test("every text of its own can be given in Malay", async () => {
  await hydrate(
    createElement(
      Multistep,
      {
        current: 3,
        progressLabel: "Langkah 3 daripada 3",
        completedLabel: "Selesai",
        invalidLabel: "Ralat",
      },
      [step("Akaun"), step("Butiran", { invalid: true }), step("Semak")],
    ),
  );
  expect(steps().map(read)).toEqual([
    ["Akaun", "Selesai"],
    ["Butiran", "Ralat"],
    ["Langkah 3 daripada 3", "Semak"],
  ]);
});

test.each([
  ["Multistep", Multistep, "ol", { current: 1 }],
  ["MultistepItem", MultistepItem, "li", {}],
  ["MultistepTitle", MultistepTitle, "span", {}],
  ["MultistepDescription", MultistepDescription, "p", {}],
])(
  "%s forwards its ref, class and other props",
  async (name, part, tag, props) => {
    const Part = part as ComponentType<Record<string, unknown>>;
    const ref = createRef<Element>();
    await hydrate(
      createElement(Part, {
        ...props,
        ref,
        className: "mine",
        "data-mine": "",
      }),
    );
    expect(ref.current!.localName).toBe(tag);
    expect(ref.current!.matches(".mine[data-mine]")).toBe(true);
    expect(Part.displayName).toBe(name);
  },
);
