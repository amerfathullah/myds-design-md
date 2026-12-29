// The icon page's tabs, search, its "/" key, count and copy buttons (#341,
// #349, #406, #617), as a reader and a screen reader get them, in English and
// Malay
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { icon_list } from "./IconDataList";

const page = vi.hoisted(() => ({ lang: "en" }));
vi.mock("next/navigation", () => ({ useParams: () => ({ lang: page.lang }) }));

import IconHomepage from "@/app/[lang]/icon/page";

const text = {
  en: {
    tabs: "Icon sets",
    copy: "Copy",
    copied: "Copied",
    failed: "Failed to copy. Please try again.",
    many: (count: number) => `${count} icons`,
    one: "1 icon",
    none: "No icons match.",
    search: "Search by name",
    shortcut: "Use the / key to search",
  },
  ms: {
    tabs: "Set ikon",
    copy: "Salin",
    copied: "Disalin",
    failed: "Gagal menyalin. Sila cuba lagi.",
    many: (count: number) => `${count} ikon`,
    one: "1 ikon",
    none: "Tiada ikon yang sepadan.",
    search: "Cari mengikut nama",
    shortcut: "Guna kekunci / untuk mencari",
  },
};

const all = <T extends Element = HTMLElement>(selector: string) => [
  ...document.querySelectorAll<T>(selector),
];
const label = (element: Element) => element.getAttribute("aria-label");
const copyButtons = () => all<HTMLButtonElement>("[role=tabpanel] button");
const copyButton = (name: string) =>
  copyButtons().find((button) => label(button)?.endsWith(` ${name}`))!;
const statuses = () => all("[role=status]").map((el) => el.textContent);
// The tiles that show some text over the icon, by what they show
const shown = () =>
  copyButtons()
    .filter((button) => button.textContent)
    .map((button) => [label(button), button.textContent]);

let root: Root;
const writeText = vi.fn<(text: string) => Promise<void>>();

const click = (element: HTMLElement) => act(async () => element.click());
const wait = (ms: number) =>
  act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const search = (value: string) =>
  act(async () => {
    const input = document.querySelector("input")!;
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const selectTab = (tab: HTMLElement) =>
  act(async () => {
    tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  });

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue();
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
});

afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe.each(["en", "ms"] as const)("the icon page in %s", (lang) => {
  const words = text[lang];

  beforeEach(async () => {
    page.lang = lang;
    const container = document.body.appendChild(document.createElement("div"));
    root = createRoot(container);
    const element = await IconHomepage({
      params: Promise.resolve({ lang }),
      searchParams: Promise.resolve({}),
    });
    await act(async () => root.render(element));
  });

  test("the tab list has a name, and each tab has a panel", async () => {
    expect(all("[role=tablist]").map(label)).toEqual([words.tabs]);
    const tabs = all("[role=tab]");
    expect(tabs).toHaveLength(7);
    for (const tab of tabs) {
      await selectTab(tab);
      const panel = document.getElementById(tab.getAttribute("aria-controls")!);
      expect(panel?.getAttribute("role")).toBe("tabpanel");
      expect(panel?.getAttribute("aria-labelledby")).toBe(tab.id);
      // The one grid on the page is in the selected tab's panel
      expect(copyButtons().length).toBeGreaterThan(0);
      expect(copyButtons().every((button) => panel?.contains(button))).toBe(
        true,
      );
    }
  });

  // happy-dom has no layout, so this can't see the tab or its ring cut off
  test("a tab that gets focus is scrolled into view, and the page no more than it must be", async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");
    const tabs = all("[role=tab]");
    for (const tab of tabs) await act(async () => tab.focus());
    expect(scrollIntoView.mock.contexts).toEqual(tabs);
    for (const [options] of scrollIntoView.mock.calls)
      expect(options).toMatchObject({ block: "nearest", inline: "nearest" });
  });

  test("each copy button is named after its icon", () => {
    expect(copyButtons().map(label)).toEqual(
      icon_list.map(({ name }) => `${words.copy} ${name}`),
    );
  });

  test("a copy shows and announces that it worked, for 2 seconds after the last click", async () => {
    await click(copyButton("sun"));
    expect(writeText.mock.lastCall?.[0]).toMatch(/^<svg/);
    expect(shown()).toEqual([[`${words.copy} sun`, `${words.copied}!`]]);
    expect(statuses()).toContain(words.copied);

    await wait(1500);
    const [announced] = all("[role=status] > *");
    await click(copyButton("sun"));
    // The same words again are announced only if their element is a new one
    expect(all("[role=status] > *")[0]).not.toBe(announced);
    await wait(1500);
    expect(shown()).toHaveLength(1);

    await wait(500);
    expect(shown()).toEqual([]);
    expect(statuses()).not.toContain(words.copied);
  });

  test("nothing says it's copied before it is", async () => {
    let finish = () => {};
    writeText.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await click(copyButton("sun"));
    expect(shown()).toEqual([]);
    await act(async () => finish());
    expect(shown()).toHaveLength(1);
  });

  test.each([
    ["the browser refuses", () => writeText.mockRejectedValue(new Error())],
    ["there's no clipboard", () => vi.stubGlobal("navigator", {})],
  ])("a copy that fails because %s says so", async (_, fail) => {
    fail();
    await click(copyButton("sun"));
    expect(shown()).toEqual([[`${words.copy} sun`, words.failed]]);
    expect(statuses()).toContain(words.failed);
  });

  test("the message stays with the icon that was copied", async () => {
    await click(copyButtons()[0]);
    await search("sun");
    expect(copyButtons().map(label)).toEqual([`${words.copy} sun`]);
    expect(shown()).toEqual([]);
  });

  test("the number of icons that match is shown and announced", async () => {
    const [count] = all("[role=status]");
    expect(count.textContent).toBe(words.many(icon_list.length));
    await search("sun");
    expect(count.textContent).toBe(words.one);
    await search("zzzz");
    expect(count.textContent).toBe(words.none);
    await search("");
    await selectTab(all("[role=tab]")[1]);
    expect(count.textContent).toBe(
      words.many(icon_list.filter(({ type }) => type === "generic").length),
    );
    // The same element all along, so its changes are announced
    expect(count.isConnected).toBe(true);
    expect(count.closest("[role=tabpanel]")).toBe(null);
  });

  test("/ focuses the search, but not from another field, nor once it's off", async () => {
    const slash = () =>
      act(async () => {
        document.activeElement!.dispatchEvent(
          new KeyboardEvent("keydown", { key: "/", bubbles: true }),
        );
      });
    const other = document.body.appendChild(document.createElement("textarea"));
    other.focus();
    await slash();
    expect(document.activeElement).toBe(other);
    other.blur();
    await slash();
    expect(label(document.activeElement!)).toBe(words.search);

    const [box] = all("[role=checkbox]");
    expect(box.closest("label")?.textContent).toBe(words.shortcut);
    await click(box);
    (document.activeElement as HTMLElement).blur();
    await slash();
    expect(document.activeElement).toBe(document.body);
    // The choice outlives the page, so the next test starts with it on
    await click(box);
  });
});
