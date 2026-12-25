// @vitest-environment happy-dom
// A `className` on a part merges with the part's own classes, the author's
// last (#396). These six parts once let it replace them all.
import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { Masthead, MastheadHeader, MastheadTrigger } from "./masthead";
import {
  Pagination,
  PaginationNext,
  PaginationNumber,
  PaginationPrevious,
} from "./pagination";
import { Tabs, TabsCounter, TabsList, TabsTrigger } from "./tabs";

type Props = { className?: string | undefined };

// A Pagination of 5 pages, on `page`
const onPage = (page: number, part: ReactNode) =>
  createElement(
    Pagination,
    { page, count: 50, limit: 10, onPageChange: () => {} },
    part,
  );
const inTab = (size: "small" | "medium", counter: ReactNode) =>
  createElement(
    Tabs,
    { defaultValue: "a", size },
    createElement(
      TabsList,
      null,
      createElement(TabsTrigger, { value: "a" }, "All", counter),
    ),
  );

// Each part, in the parents it needs, given `props`
const currentNumber = (props: Props) =>
  onPage(2, createElement(PaginationNumber, { number: 2, ...props }));
const otherNumber = (props: Props) =>
  onPage(1, createElement(PaginationNumber, { number: 2, ...props }));
const parts: Record<string, (props: Props) => ReactElement> = {
  "PaginationNumber on the current page": currentNumber,
  "PaginationNumber on another page": otherNumber,
  "PaginationPrevious, disabled": (props) =>
    onPage(1, createElement(PaginationPrevious, props)),
  "PaginationNext, disabled": (props) =>
    onPage(5, createElement(PaginationNext, props)),
  "TabsCounter, small": (props) =>
    inTab("small", createElement(TabsCounter, { ...props, children: "3" })),
  "TabsCounter, medium": (props) =>
    inTab("medium", createElement(TabsCounter, { ...props, children: "3" })),
  MastheadHeader: (props) =>
    createElement(
      Masthead,
      null,
      createElement(MastheadHeader, props, "An official website"),
    ),
  MastheadTrigger: (props) =>
    createElement(
      Masthead,
      null,
      createElement(MastheadTrigger, props, "How to identify"),
    ),
};

// The class lists of every element `element` renders, in order
function classesOf(element: ReactElement) {
  const template = document.createElement("template");
  template.innerHTML = renderToStaticMarkup(element);
  return [...template.content.querySelectorAll("*")].map((rendered) => [
    ...rendered.classList,
  ]);
}

describe.each(Object.entries(parts))("%s", (_, part) => {
  const own = classesOf(part({}));

  test("keeps its own classes under the author's", () => {
    const merged = classesOf(part({ className: "author-class" }));
    // The part is the one element that the author's class reaches
    const index = merged.findIndex((list) => list.includes("author-class"));
    expect(own[index]).not.toEqual([]);
    expect(merged).toEqual(
      own.map((list, at) => (at === index ? [...list, "author-class"] : list)),
    );
  });

  test.each([undefined, ""])("isn't changed by a className of %j", (none) => {
    expect(classesOf(part({ className: none }))).toEqual(own);
  });
});

describe("On PaginationNumber", () => {
  const buttonOf = (element: ReactElement) =>
    classesOf(element).find((list) => list.includes("w-10"));

  test("a class that conflicts with none of its own keeps the box, the fill and the forced-colours border", () => {
    const className = "rounded-full";
    expect(buttonOf(currentNumber({ className }))).toEqual(
      expect.arrayContaining(["h-10", "bg-bg-washed-active", className]),
    );
    expect(buttonOf(otherNumber({ className }))).toEqual(
      expect.arrayContaining([
        "h-10",
        "forced-colors:not-hover:border-[Canvas]",
        className,
      ]),
    );
  });

  test("a background replaces the current page's fill", () => {
    const button = buttonOf(currentNumber({ className: "bg-bg-primary-50" }));
    expect(button).toContain("bg-bg-primary-50");
    expect(button).not.toContain("bg-bg-washed-active");
  });
});

test.each([
  ["PaginationPrevious", PaginationPrevious],
  ["PaginationNext", PaginationNext],
])(
  "%s with `asChild` gives your element its `className`, and no class of its own",
  (_, Part) => {
    const link = createElement("a", { href: "#", className: "child" }, "Go");
    // On the only page, so both are disabled
    const [, element] = classesOf(
      createElement(
        Pagination,
        { page: 1, count: 1, limit: 10, onPageChange: () => {} },
        createElement(Part, { asChild: true, className: "part" }, link),
      ),
    );
    expect([...element!].sort()).toEqual(["child", "part"]);
  },
);
