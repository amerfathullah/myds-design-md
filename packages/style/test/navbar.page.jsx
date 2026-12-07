// The page navbar.test.mjs renders in Chromium: a button before the Navbar,
// the Navbar composed as the docs compose it, with a logo, a menu and
// NavbarAction's toggle, then a main column of controls. The `menu` query
// parameter picks the menu's items, from `menus` below. `label`, when given,
// is the toggle's `aria-label`, and `id`, when given, even empty, is the
// Navbar's `id`. `data-test` names what the test focuses or scrolls.
// NavbarMenu renders its items in the desktop list while the mobile menu is
// closed, and in the mobile menu while it's open (#214), so the test names
// them by where they are. The main column is taller than the window, so the
// page can scroll. The test bundles this file with esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../react/src/components/dialog";
import {
  Navbar,
  NavbarAction,
  NavbarLogo,
  NavbarMenu,
  NavbarMenuDropdown,
  NavbarMenuItem,
} from "../../react/src/components/navbar";

window.ready = [];

const logo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='32'%3E%3Crect width='40' height='32' fill='%23a1a1aa'/%3E%3C/svg%3E";

const item = (name) => (
  <NavbarMenuItem key={name} href={`#${name.replace(" ", "-")}`}>
    {name}
  </NavbarMenuItem>
);

// `count` items, `${name} 1` to `${name} ${count}`
const items = (count, name = "Item") =>
  Array.from({ length: count }, (_, index) => item(`${name} ${index + 1}`));

const dropdown = (
  <NavbarMenuDropdown key="Dropdown" title="Dropdown">
    {item("Sub C")}
    {item("Sub D")}
  </NavbarMenuDropdown>
);

// An item that isn't a NavbarMenuItem, as an author may put in the menu
const other = (name, control) => (
  <li key={name} className="list-none">
    {control}
  </li>
);

// A Dialog whose content is a scroll box taller than it shows
const scrollingDialog = other(
  "dialog",
  <Dialog>
    <DialogTrigger>
      <Button variant="default-ghost" data-test="open-dialog">
        Open dialog
      </Button>
    </DialogTrigger>
    <DialogBody data-test="dialog">
      <DialogHeader>
        <DialogTitle>Terms</DialogTitle>
      </DialogHeader>
      <DialogContent
        className="max-h-24 overflow-y-auto"
        data-test="dialog-scroll"
      >
        <DialogDescription>Read the terms to the end.</DialogDescription>
        <div style={{ height: 600 }} />
      </DialogContent>
    </DialogBody>
  </Dialog>,
);

const menus = {
  // The dropdown last
  a: [item("Menu A"), item("Menu B"), dropdown],
  // The dropdown in the middle
  b: [item("Menu A"), dropdown, item("Menu B")],
  // Links only
  c: [item("Menu A"), item("Menu B")],
  // Controls of every kind Tab reaches, and a link the author took out of
  // the tab order
  d: [
    item("Menu A"),
    other("input", <input data-test="input" aria-label="Search" />),
    other(
      "select",
      <select data-test="select" aria-label="Language">
        <option>EN</option>
        <option>BM</option>
      </select>,
    ),
    other(
      "div",
      <div data-test="div" tabIndex={0}>
        Div
      </div>,
    ),
    other(
      "skipped",
      <a data-test="skipped" href="#skipped" tabIndex={-1}>
        Skipped
      </a>,
    ),
    item("Menu B"),
  ],
  // A button that opens the library's Dialog
  dialog: [
    item("Menu A"),
    other(
      "dialog",
      <Dialog>
        <DialogTrigger>
          <Button variant="default-ghost" data-test="open-dialog">
            Open dialog
          </Button>
        </DialogTrigger>
        <DialogBody data-test="dialog">
          <DialogHeader>
            <DialogTitle>Leave the page?</DialogTitle>
          </DialogHeader>
          <DialogContent>
            <DialogDescription>Your changes aren't saved.</DialogDescription>
          </DialogContent>
          <DialogFooter>
            <Button variant="default-outline">Stay</Button>
            <Button variant="danger-fill">Leave</Button>
          </DialogFooter>
        </DialogBody>
      </Dialog>,
    ),
    item("Menu B"),
  ],
  // The Dialog above, then 30 items
  dialogScroll: [scrollingDialog, ...items(30)],
  // Taller than the list's 80dvh cap at 390×500
  long: items(30),
  // Taller than the list's cap at 844×390 once More, the dropdown, is open
  landscape: [
    item("Menu A"),
    item("Menu B"),
    <NavbarMenuDropdown key="More" title="More">
      {items(8, "Sub")}
    </NavbarMenuDropdown>,
    item("Menu C"),
  ],
};

function Page() {
  const params = new URLSearchParams(location.search);
  const menu = params.get("menu") ?? "a";
  // Only a given label replaces the toggle's own "Menu"
  const label = params.get("label");
  // Only a given id reaches Navbar, which generates one for the `<header>`
  // otherwise
  const id = params.get("id");
  useEffect(() => void window.ready.push("page"), []);
  return (
    <>
      <button type="button" data-test="before">
        Before
      </button>
      <Navbar {...(id === null ? {} : { id })}>
        <NavbarLogo src={logo} alt="" href="#logo">
          Agency
        </NavbarLogo>
        <NavbarMenu>{menus[menu]}</NavbarMenu>
        <NavbarAction
          data-test="toggle"
          {...(label === null ? {} : { "aria-label": label })}
        />
      </Navbar>
      <main className="flex flex-col gap-4 p-4">
        <button type="button" data-test="after-1">
          After 1
        </button>
        <button type="button" data-test="after-2">
          After 2
        </button>
        <div style={{ height: "200vh" }} />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
