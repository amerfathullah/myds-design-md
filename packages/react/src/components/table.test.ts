// @vitest-environment happy-dom
import { act, createElement, createRef, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];
afterEach(async () => {
  for (const unmount of unmounts.splice(0)) await unmount();
  vi.restoreAllMocks();
});

// Mounts `element` in a container on the page, and returns the container and
// a function that unmounts it
async function mount(element: ReactElement) {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const unmount = async () => {
    await act(async () => root.unmount());
    container.remove();
  };
  unmounts.push(unmount);
  await act(async () => root.render(element));
  return { container, unmount };
}

// A Table with a header row and one body row, `props` on Table
const table = (props: Record<string, unknown> = {}) =>
  createElement(
    Table,
    props,
    createElement(
      TableHeader,
      null,
      createElement(TableRow, null, createElement(TableHead, null, "Name")),
    ),
    createElement(
      TableBody,
      null,
      createElement(TableRow, null, createElement(TableCell, null, "Aminah")),
    ),
  );

// The scroll padding utilities among `element`'s classes
const scrollPadding = (element: Element) =>
  [...element.classList].filter((name) => name.startsWith("scroll-p"));

const padded = [
  "scroll-pt-[calc(var(--table-header-height)+4px)]",
  "scroll-pr-[calc(var(--table-pin-right)+4px)]",
  "scroll-pb-1",
  "scroll-pl-[calc(var(--table-pin-left)+4px)]",
];

describe("Table's scroll wrapper", () => {
  test("is padded by the sticky header's and pinned columns' sizes, and 4px at the bottom", async () => {
    const { container } = await mount(table());
    const wrapper = container.firstElementChild!;
    expect(wrapper.tagName).toBe("DIV");
    expect(scrollPadding(wrapper)).toEqual(padded);
    // Its other classes, from #285, stay
    expect(wrapper.className).toMatch(
      /^relative isolate w-full overflow-auto /,
    );
  });

  test("`scroll-p-0` removes the padding, and `scroll-pt-0` only the top's", async () => {
    const off = await mount(table({ className: "scroll-p-0" }));
    expect(scrollPadding(off.container.firstElementChild!)).toEqual([
      "scroll-p-0",
    ]);
    const top = await mount(table({ className: "scroll-pt-0" }));
    expect(scrollPadding(top.container.firstElementChild!)).toEqual([
      ...padded.slice(1),
      "scroll-pt-0",
    ]);
  });

  test("renders the same classes on the server, and no sizes", () => {
    const html = renderToString(table());
    for (const name of padded) expect(html).toContain(name);
    // The sizes are inline custom properties, set only once mounted
    expect(html).not.toContain("style=");
  });

  test("gets no size where nothing is sticky, and keeps none after unmount", async () => {
    const { container, unmount } = await mount(table());
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.getAttribute("style")).toBeNull();
    await unmount();
    expect(wrapper.style.getPropertyValue("--table-header-height")).toBe("");
  });

  test("sets each size the sticky parts reach, and removes it once they stop sticking", async () => {
    // happy-dom has no layout, so the header and its first cell report sizes
    // of their own, and are made sticky inline
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        const size = { THEAD: [300, 44], TH: [120, 44] }[this.tagName] ?? [
          0, 0,
        ];
        return DOMRect.fromRect({ width: size[0], height: size[1] });
      },
    );
    const sticky = (props: Record<string, unknown>, pinned: boolean) =>
      createElement(
        Table,
        props,
        createElement(
          TableHeader,
          { style: pinned ? { position: "sticky", top: "0px" } : undefined },
          createElement(
            TableRow,
            null,
            createElement(
              TableHead,
              {
                style: pinned
                  ? { position: "sticky", left: "8px", right: "auto" }
                  : undefined,
              },
              "Name",
            ),
          ),
        ),
      );
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    unmounts.push(async () => {
      await act(async () => root.unmount());
      container.remove();
    });
    await act(async () => root.render(sticky({}, true)));
    const wrapper = container.firstElementChild as HTMLElement;
    const sizes = () =>
      ["--table-header-height", "--table-pin-left", "--table-pin-right"].map(
        (name) => wrapper.style.getPropertyValue(name),
      );
    expect(sizes()).toEqual(["44px", "128px", ""]);
    await act(async () => root.render(sticky({}, false)));
    expect(sizes()).toEqual(["", "", ""]);
  });

  test("sets the offset of each header cell pinned to a side, from that side's edge, and removes those that stop sticking", async () => {
    // happy-dom has no layout, so each header cell reports a width of its own
    const widths: Record<string, number> = { A: 100, B: 120.5, D: 80, E: 60 };
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        return DOMRect.fromRect({
          width: widths[this.textContent ?? ""] ?? 0,
          height: 44,
        });
      },
    );
    const left = { position: "sticky", left: "0px", right: "auto" };
    const right = { position: "sticky", left: "auto", right: "0px" };
    const head = (name: string, style?: object) =>
      createElement(TableHead, { key: name, style }, name);
    const pinned = (stuck: string[]) =>
      createElement(
        Table,
        null,
        createElement(
          TableHeader,
          null,
          createElement(
            TableRow,
            null,
            head("A", stuck.includes("A") ? left : undefined),
            head("B", stuck.includes("B") ? left : undefined),
            head("C"),
            head("D", stuck.includes("D") ? right : undefined),
            head("E", stuck.includes("E") ? right : undefined),
          ),
        ),
      );
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    unmounts.push(async () => {
      await act(async () => root.unmount());
      container.remove();
    });
    await act(async () => root.render(pinned(["A", "B", "D", "E"])));
    const wrapper = container.firstElementChild as HTMLElement;
    // happy-dom's style declaration can't be listed, so read the names
    const offsets = () =>
      Object.fromEntries(
        ["left", "right"]
          .flatMap((side) =>
            [0, 1, 2, 3].map((n) => `--table-pin-${side}-${n}`),
          )
          .map((name) => [name, wrapper.style.getPropertyValue(name)])
          .filter(([, value]) => value),
      );
    // Left cells count from the left edge, right cells from the right edge
    expect(offsets()).toEqual({
      "--table-pin-left-0": "0px",
      "--table-pin-left-1": "100px",
      "--table-pin-right-0": "0px",
      "--table-pin-right-1": "60px",
    });
    await act(async () => root.render(pinned(["B", "E"])));
    expect(offsets()).toEqual({
      "--table-pin-left-0": "0px",
      "--table-pin-right-0": "0px",
    });
    await act(async () => root.unmount());
    expect(offsets()).toEqual({});
  });
});

describe("Table's ref", () => {
  test("goes to the `<table>`, as an object or a callback", async () => {
    const object = createRef<HTMLTableElement>();
    await mount(table({ ref: object }));
    expect(object.current?.tagName).toBe("TABLE");

    const calls: (HTMLTableElement | null)[] = [];
    const { unmount } = await mount(
      table({ ref: (node: HTMLTableElement | null) => void calls.push(node) }),
    );
    expect(calls.map((node) => node?.tagName ?? null)).toEqual(["TABLE"]);
    await unmount();
    expect(calls.map((node) => node?.tagName ?? null)).toEqual(["TABLE", null]);
  });
});
