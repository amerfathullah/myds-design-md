// @vitest-environment happy-dom
//
// What the components the library gained last share: each
// part renders on the server and hydrates, takes a class and other props, and
// forwards its ref. React 18 runs this too. The style package's
// guideline-components.test.mjs uses them in Chromium, and its
// progress-bar.test.mjs the ProgressBar.
import {
  act,
  createElement,
  createRef,
  type ComponentType,
  type ReactNode,
} from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { computeAccessibleName } from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Backlink } from "./backlink";
import { CharacterCount } from "./character-count";
import { Combobox } from "./combobox";
import { Details, DetailsContent, DetailsTrigger } from "./details";
import {
  FilePreview,
  FileUpload,
  FileUploadDescription,
  FileUploadError,
  FileUploadHeader,
  FileUploadList,
  FileUploadTitle,
  FileUploadTrigger,
} from "./file-upload";
import { BlockQuote, InsetText } from "./inset-text";
import {
  Panel,
  PanelContent,
  PanelDetail,
  PanelIcon,
  PanelLabel,
  PanelTitle,
} from "./panel";
import { PasswordInput } from "./password-input";
import { ProgressBar } from "./progress-bar";
import {
  TaskList,
  TaskListHint,
  TaskListItem,
  TaskListStatus,
  TaskListTitle,
} from "./task-list";
import { WysiwygEditor } from "./wysiwyg-editor";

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

type Part = ComponentType<Record<string, unknown>>;
type Case = [
  name: string,
  part: unknown,
  tag: string,
  props?: Record<string, unknown>,
  children?: ReactNode,
];
const options = [{ value: "johor", label: "Johor" }];
const parts: Case[] = [
  ["Backlink", Backlink, "a", { href: "/" }],
  ["CharacterCount", CharacterCount, "textarea", { limit: 5 }],
  ["Combobox", Combobox, "button", { options }],
  ["Details", Details, "details"],
  ["DetailsTrigger", DetailsTrigger, "summary", {}, "More"],
  ["DetailsContent", DetailsContent, "div"],
  ["FileUpload", FileUpload, "div"],
  ["FileUploadHeader", FileUploadHeader, "div"],
  ["FileUploadTitle", FileUploadTitle, "p"],
  ["FileUploadDescription", FileUploadDescription, "div"],
  ["FileUploadTrigger", FileUploadTrigger, "button"],
  ["FileUploadError", FileUploadError, "p"],
  ["FileUploadList", FileUploadList, "ul", {}, "a"],
  ["FilePreview", FilePreview, "div", { name: "a.pdf" }],
  ["InsetText", InsetText, "div"],
  ["BlockQuote", BlockQuote, "figure", { author: "A" }],
  ["Panel", Panel, "div"],
  ["PanelIcon", PanelIcon, "svg", {}, createElement("svg")],
  ["PanelTitle", PanelTitle, "h2", {}, "Title"],
  ["PanelContent", PanelContent, "div"],
  ["PanelLabel", PanelLabel, "p"],
  ["PanelDetail", PanelDetail, "p"],
  ["PasswordInput", PasswordInput, "input"],
  ["ProgressBar", ProgressBar, "div", { value: 60 }],
  ["TaskList", TaskList, "ul"],
  ["TaskListItem", TaskListItem, "li"],
  ["TaskListTitle", TaskListTitle, "a", { href: "/" }, "Task"],
  ["TaskListHint", TaskListHint, "p"],
  ["TaskListStatus", TaskListStatus, "div"],
  ["WysiwygEditor", WysiwygEditor, "div", { "aria-label": "Text" }],
];

describe.each(parts)("%s", (name, part, tag, props, children) => {
  test("hydrates, and forwards its ref, class and other props", async () => {
    const ref = createRef<Element>();
    await hydrate(
      createElement(
        part as Part,
        { ...props, ref, className: "mine", "data-mine": "yes" },
        children,
      ),
    );
    expect(ref.current?.localName).toBe(tag);
    expect(container.querySelector(".mine")).not.toBeNull();
    expect(container.querySelector("[data-mine=yes]")).not.toBeNull();
    expect((part as Part).displayName).toBe(name);
  });
});

test("an author's class replaces the component's own", async () => {
  await hydrate(createElement(Panel, { className: "bg-primary-900" }));
  expect(container.firstElementChild!.className).not.toContain(
    "bg-primary-700",
  );
});

describe("asChild", () => {
  test.each([
    [
      "Backlink",
      Backlink,
      createElement("a", { href: "/a" }, "Back to A"),
      "a",
    ],
    ["InsetText", InsetText, createElement("p", null, "Text"), "p"],
    ["PanelTitle", PanelTitle, createElement("h1", null, "Title"), "h1"],
    [
      "TaskListTitle",
      TaskListTitle,
      createElement("a", { href: "/a" }, "T"),
      "a",
    ],
  ])("%s renders its child", async (_, part, child, tag) => {
    await hydrate(createElement(part as Part, { asChild: true }, child));
    expect(container.childElementCount).toBe(1);
    expect(container.firstElementChild!.localName).toBe(tag);
    expect(container.firstElementChild!.className).not.toBe("");
  });
});

// Every name the library gives a control is a prop, for the site's language
test("the controls' names can be given in Malay", async () => {
  await hydrate([
    createElement(PasswordInput, {
      key: 1,
      "aria-label": "Kata laluan",
      showLabel: "Tunjukkan kata laluan",
    }),
    createElement(FilePreview, {
      key: 2,
      name: "surat.pdf",
      removeLabel: "Buang fail",
      onRemove: () => {},
    }),
    createElement(WysiwygEditor, {
      key: 3,
      "aria-label": "Surat",
      labels: { bold: "Tebal", toolbar: "Pemformatan" },
    }),
  ]);
  const names = [...container.querySelectorAll("button, [role=toolbar]")].map(
    (element) => computeAccessibleName(element),
  );
  expect(names).toEqual(
    expect.arrayContaining([
      "Tunjukkan kata laluan",
      "Buang fail: surat.pdf",
      "Tebal",
      "Pemformatan",
    ]),
  );
});

test("FilePreview writes sizes as people read them", async () => {
  const sizes = [0, 1023, 1024, 1258291, 26214400, 104857600, 3 * 1024 ** 3];
  await hydrate(
    sizes.map((size) =>
      createElement(FilePreview, { key: size, name: "a", size }),
    ),
  );
  expect(
    [...container.querySelectorAll("[title] + span")].map(
      ({ textContent }) => textContent,
    ),
  ).toEqual(["0 B", "1023 B", "1 KB", "1.2 MB", "25 MB", "100 MB", "3 GB"]);
});

test("a controlled Combobox and CharacterCount show the value they're given", async () => {
  await hydrate([
    createElement(Combobox, { key: 1, options, value: "johor" }),
    createElement(CharacterCount, {
      key: 2,
      limit: 5,
      value: "123",
      onChange: () => {},
    }),
  ]);
  expect(container.querySelector("button")!.textContent).toBe("Johor");
  expect(container.querySelector("p")!.textContent).toBe("2 characters left");
});
