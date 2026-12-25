// @vitest-environment happy-dom
/**
 * An icon inside a named control, an alert dialog's status icon and the
 * Masthead's flag are decoration, so assistive technology skips them
 * (ADR-0013, #388, #532). `accessible-names.test.ts`
 * checks the crosses in close and clear buttons, and
 * `decorative-icons.guard.test.ts` reads the source for icons that no test
 * here renders.
 */
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import {
  computeAccessibleDescription,
  computeAccessibleName,
} from "dom-accessibility-api";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ThemeProvider } from "../hooks/use-theme";
import {
  BellIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CrossIcon,
  DesktopIcon,
  HamburgerMenuIcon,
  InfoIcon,
  MinusIcon,
  MoonIcon,
  QuestionCircleIcon,
  ReloadIcon,
  SearchIcon,
  SunIcon,
  WarningCircleIcon,
  WarningDiamondIcon,
} from "../icons";
import { MalaysiaFlag } from "../national-marks/malaysia-flag";
import { isIcon, type Icon } from "../svg/icon-test-markup";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "./alert-dialog";
import { Calendar } from "./calendar";
import { Checkbox } from "./checkbox";
import { Cell, DataTable } from "./data-table";
import { DatePicker } from "./date-picker";
import { DateRangePicker } from "./daterange-picker";
import {
  Masthead,
  MastheadHeader,
  MastheadTitle,
  MastheadTrigger,
} from "./masthead";
import { Navbar, NavbarAction, NavbarMenu, NavbarMenuItem } from "./navbar";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "./pagination";
import {
  SearchBar,
  SearchBarInputContainer,
  SearchBarSearchButton,
} from "./search-bar";
import { TableTooltip } from "./table";
import { ThemeSwitch } from "./theme-switch";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => Promise<void>)[] = [];

// Mounts `element` in a container on the page, as an app would, and returns
// the container. Portalled content lands in `<body>`, outside it.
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
  document.documentElement.removeAttribute("class");
  localStorage.clear();
  expect(logged).toEqual([]);
  expect(document.body.innerHTML).toBe("");
});

const click = (element: HTMLElement) => act(async () => element.click());

// Whether assistive technology skips `element`
const isHidden = (element: Element) =>
  element.closest('[aria-hidden="true"]') !== null;

// Each copy of `icon` on the page: whether it's hidden, and the accessible
// name of the control it's in, or `null` outside one
const copiesOf = (icon: Icon) =>
  [...document.querySelectorAll("svg")]
    .filter((svg) => isIcon(svg, icon))
    .map((svg) => {
      const control = svg.closest(
        'button, [role="combobox"], [role="checkbox"], [role="option"]',
      );
      return {
        hidden: isHidden(svg),
        control: control && computeAccessibleName(control),
      };
    });

// What `copiesOf` returns for one hidden copy in each control named here
const hiddenIn = (...controls: (string | null)[]) =>
  controls.map((control) => ({ hidden: true, control }));

describe("AlertDialog", () => {
  // Its title or its description says the Variant (ADR-0013)
  test.each([
    ["info", InfoIcon],
    ["success", CheckCircleIcon],
    ["warning", WarningCircleIcon],
    ["danger", WarningDiamondIcon],
  ] as const)("hides the status icon of a %s dialog", async (variant, icon) => {
    await mount(
      createElement(
        AlertDialog,
        { variant, open: true },
        createElement(
          AlertDialogContent,
          null,
          createElement(AlertDialogTitle, null, "Padam draf ini?"),
          createElement(
            AlertDialogDescription,
            null,
            "Tindakan ini tidak boleh dibatalkan.",
          ),
        ),
      ),
    );
    expect(copiesOf(icon)).toEqual(hiddenIn(null));
    const dialog = document.querySelector('[role="alertdialog"]')!;
    expect(computeAccessibleName(dialog)).toBe("Padam draf ini?");
    expect(computeAccessibleDescription(dialog)).toBe(
      "Tindakan ini tidak boleh dibatalkan.",
    );
  });
});

describe("Checkbox", () => {
  // Both are in the page while it's checked, and CSS shows one
  test.each([true, "indeterminate"] as const)(
    "hides its tick and its dash when `checked` is %j",
    async (checked) => {
      await mount(createElement(Checkbox, { checked, "aria-label": "Setuju" }));
      expect(copiesOf(CheckIcon)).toEqual(hiddenIn("Setuju"));
      expect(copiesOf(MinusIcon)).toEqual(hiddenIn("Setuju"));
    },
  );
});

describe("Calendar", () => {
  const previous = "Go to the Previous Month";
  const next = "Go to the Next Month";

  test("hides the chevrons of its previous and next buttons", async () => {
    await mount(createElement(Calendar, { mode: "single" }));
    expect(copiesOf(ChevronLeftIcon)).toEqual(hiddenIn(previous));
    expect(copiesOf(ChevronRightIcon)).toEqual(hiddenIn(next));
  });

  test.each([
    ["DatePicker", createElement(DatePicker)],
    ["DateRangePicker", createElement(DateRangePicker)],
  ] as const)("hides them in %s's open calendar", async (_, picker) => {
    const page = await mount(picker);
    await click([...page.querySelectorAll("button")].at(-1)!);
    expect(copiesOf(ChevronLeftIcon)).toEqual(hiddenIn(previous));
    expect(copiesOf(ChevronRightIcon)).toEqual(hiddenIn(next));
  });
});

describe("DatePicker", () => {
  // It renders two triggers, one for the dialog and one for the popover, and
  // CSS shows one
  const triggers = ["dd / mm / yyyy", "dd / mm / yyyy"];

  test("hides its triggers' calendar icon", async () => {
    await mount(createElement(DatePicker));
    expect(copiesOf(CalendarIcon)).toEqual(hiddenIn(...triggers));
  });

  test("hides an author's `icon`", async () => {
    await mount(createElement(DatePicker, { icon: createElement(BellIcon) }));
    expect(copiesOf(CalendarIcon)).toEqual([]);
    expect(copiesOf(BellIcon)).toEqual(hiddenIn(...triggers));
  });
});

describe("DataTable", () => {
  const column = { id: "name", accessorKey: "name", header: "Name" };

  test("hides the icon of a radio table's clear-selection button", async () => {
    await mount(
      createElement(DataTable, {
        columns: [column],
        data: [{ id: "a", name: "Aminah" }],
        selection: { id_by: "id", mode: "radio" },
      }),
    );
    expect(copiesOf(ReloadIcon)).toEqual(hiddenIn("Clear selection"));
  });

  test("hides the chevron of `Cell.Expand`, closed and open", async () => {
    const page = await mount(
      createElement(DataTable, {
        columns: [{ ...column, cell: Cell.Expand }],
        data: [
          { id: "a", name: "Aminah", children: [{ id: "b", name: "Badrul" }] },
        ],
        nest: { id_by: "children" },
      }),
    );
    const toggle = page.querySelector("button")!;
    for (const expanded of ["false", "true"]) {
      expect(toggle.getAttribute("aria-expanded")).toBe(expanded);
      expect(copiesOf(ChevronRightIcon)).toEqual(hiddenIn("expand row"));
      await click(toggle);
    }
  });
});

describe("Masthead", () => {
  beforeEach(async () => {
    await mount(
      createElement(
        Masthead,
        null,
        createElement(
          MastheadHeader,
          null,
          createElement(
            MastheadTitle,
            null,
            "Laman Web Rasmi Kerajaan Malaysia",
          ),
          createElement(MastheadTrigger, null, "Kenal pasti begini"),
        ),
      ),
    );
  });

  // The title beside it already says whose site this is
  test("hides its flag", () => {
    expect(copiesOf(MalaysiaFlag)).toEqual(hiddenIn(null));
  });

  test("hides its trigger's chevron", () => {
    expect(copiesOf(ChevronDownIcon)).toEqual(hiddenIn("Kenal pasti begini"));
  });
});

describe("NavbarAction", () => {
  test("hides its hamburger, and its cross while the menu is open", async () => {
    const page = await mount(
      createElement(
        Navbar,
        null,
        createElement(NavbarMenu, {
          children: createElement(NavbarMenuItem, {
            href: "#perkhidmatan",
            children: "Perkhidmatan",
          }),
        }),
        createElement(NavbarAction),
      ),
    );
    expect(copiesOf(HamburgerMenuIcon)).toEqual(hiddenIn("Menu"));
    expect(copiesOf(CrossIcon)).toEqual([]);
    await click(page.querySelector("button")!);
    expect(copiesOf(HamburgerMenuIcon)).toEqual([]);
    expect(copiesOf(CrossIcon)).toEqual(hiddenIn("Menu"));
  });
});

describe("Pagination", () => {
  test("hides the chevrons of its previous and next buttons", async () => {
    await mount(
      createElement(
        Pagination,
        { page: 2, count: 90, limit: 10, onPageChange: () => {} },
        createElement(
          PaginationContent,
          null,
          createElement(
            PaginationItem,
            null,
            createElement(PaginationPrevious),
          ),
          createElement(PaginationItem, null, createElement(PaginationNext)),
        ),
      ),
    );
    expect(copiesOf(ChevronLeftIcon)).toEqual(hiddenIn("previous page"));
    expect(copiesOf(ChevronRightIcon)).toEqual(hiddenIn("next page"));
  });
});

describe("SearchBarSearchButton", () => {
  test.each(["small", "medium", "large"] as const)(
    "hides its magnifier at size %s",
    async (size) => {
      await mount(
        createElement(
          SearchBar,
          { size },
          createElement(
            SearchBarInputContainer,
            null,
            createElement(SearchBarSearchButton),
          ),
        ),
      );
      expect(copiesOf(SearchIcon)).toEqual(hiddenIn("Search"));
    },
  );
});

describe("TableTooltip", () => {
  test("hides its question mark", async () => {
    await mount(
      createElement(TableTooltip, {
        "aria-label": "Maklumat lanjut",
        children: "Jumlah dalam ringgit",
      }),
    );
    expect(copiesOf(QuestionCircleIcon)).toEqual(hiddenIn("Maklumat lanjut"));
  });
});

describe("ThemeSwitch", () => {
  type SwitchProps = Parameters<typeof ThemeSwitch>[0];

  // A ThemeSwitch under a provider that starts at `defaultTheme`
  const themeSwitch = (props: SwitchProps, defaultTheme = "light") =>
    mount(
      createElement(ThemeProvider, {
        defaultTheme,
        children: createElement(ThemeSwitch, props),
      }),
    );

  test.each([
    ["light", "Light", SunIcon],
    ["dark", "Dark", MoonIcon],
    // A theme the switch doesn't list
    ["system", "Theme", DesktopIcon],
  ] as const)(
    "hides the toggle's icon under the theme %s",
    async (theme, name, icon) => {
      await themeSwitch({ as: "toggle" }, theme);
      expect(copiesOf(icon)).toEqual(hiddenIn(name));
    },
  );

  test("hides the select's icon", async () => {
    await themeSwitch({ as: "select" });
    expect(copiesOf(SunIcon)).toEqual(hiddenIn("Theme"));
  });

  test.each([
    ["toggle", "Cerah"],
    ["select", "Theme"],
  ] as const)("hides an author's icon in the %s", async (as, name) => {
    const icon = createElement(BellIcon);
    await themeSwitch({
      as,
      themes: [{ label: "Cerah", value: "light", icon }],
    });
    expect(copiesOf(BellIcon)).toEqual(hiddenIn(name));
  });
});
