// The page navbar.test.mjs renders in Chromium: a button before the Navbar,
// the Navbar composed as the docs compose it, with a logo, a menu and
// NavbarAction's toggle, then a main column of controls. The `menu` query
// parameter picks the menu's items, from `menus` below. `label`, when given,
// is the toggle's `aria-label`, and `id`, when given, even empty, is the
// Navbar's `id`. `masthead`, when given, puts a Masthead, with its header
// and explainer, in place of the button before the Navbar, as templates B
// and C compose the page frame (#282). `navLabel`, when given, is
// NavbarMenu's `aria-label`, and `navTitle`, when given, the text of a
// heading that NavbarMenu's `aria-labelledby` points at. `ssr`, when given,
// puts the page's server-rendered HTML in place, and `window.hydrate()`
// then hydrates it (#316). `data-test` names what the test focuses or
// scrolls.
// NavbarMenu renders its items in the desktop list while the mobile menu is
// closed, and in the mobile menu while it's open (#214), so the test names
// them by where they are. The main column is taller than the window, so the
// page can scroll. The test bundles this file with esbuild.
import { useEffect } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { withoutServerWarning } from "../../react/scripts/react-18-server-warning.mjs";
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
  Masthead,
  MastheadContent,
  MastheadHeader,
  MastheadSection,
  MastheadTitle,
  MastheadTrigger,
} from "../../react/src/components/masthead";
import {
  Navbar,
  NavbarAction,
  NavbarLogo,
  NavbarMenu,
  NavbarMenuDropdown,
  NavbarMenuItem,
} from "../../react/src/components/navbar";
import { Lock2Icon } from "../../react/src/icons/lock-2";
import { PutrajayaIcon } from "../../react/src/icons/putrajaya";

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

// A button that opens the library's Dialog
const leaveDialog = other(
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
  // A button that opens a Dialog, between two items
  dialog: [item("Menu A"), leaveDialog, item("Menu B")],
  // The same button, in the dropdown
  dropdownDialog: [
    item("Menu A"),
    <NavbarMenuDropdown key="Dropdown" title="Dropdown">
      {item("Sub C")}
      {leaveDialog}
    </NavbarMenuDropdown>,
  ],
  // The Dialog that scrolls, then 30 items
  dialogScroll: [scrollingDialog, ...items(30)],
  // Taller than the list's 80dvh cap at 390×500
  long: items(30),
  // Taller than the list's 80dvh cap at 390×844 and 1024×768
  items25: items(25),
  // The menu the develop docs' first example and templates B and C use
  docs: [
    item("Menu 1"),
    item("Menu 2"),
    <NavbarMenuDropdown key="Menu Dropdown" title="Menu Dropdown">
      {items(4, "Submenu")}
    </NavbarMenuDropdown>,
    item("Menu 3"),
  ],
  // Two dropdowns, so one can switch to the other. Each is taller than a
  // trigger is far from the next, so a switch puts a link where the second
  // trigger was (#480).
  two: [
    item("Menu A"),
    ...["First", "Second"].map((name) => (
      <NavbarMenuDropdown key={name} title={name}>
        {items(4, `${name} link`)}
      </NavbarMenuDropdown>
    )),
  ],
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
  const masthead = params.has("masthead");
  // Only a given name replaces the `<nav>`'s own "Main"
  const navLabel = params.get("navLabel");
  const navTitle = params.get("navTitle");
  useEffect(() => void window.ready.push("page"), []);
  return (
    <>
      {masthead ? (
        <Masthead role="region" aria-labelledby="masthead-title">
          <MastheadHeader>
            <MastheadTitle id="masthead-title">
              Official Malaysian Government Website
            </MastheadTitle>
            <MastheadTrigger data-test="masthead-trigger">
              Here's how you know
            </MastheadTrigger>
          </MastheadHeader>
          <MastheadContent>
            <MastheadSection
              icon={<PutrajayaIcon />}
              title="Official government websites end with .gov.my"
            >
              If the link does not end with <b>.gov.my</b>, exit the website
              immediately even if it looks similar.
            </MastheadSection>
            <MastheadSection
              icon={<Lock2Icon className="inline-block size-3.5" />}
              title="Secure websites use HTTPS"
            >
              Look for a lock or https:// as an added precaution. If not
              present, do not share any sensitive information.
            </MastheadSection>
          </MastheadContent>
        </Masthead>
      ) : (
        <button type="button" data-test="before">
          Before
        </button>
      )}
      <Navbar {...(id === null ? {} : { id })}>
        <NavbarLogo src={logo} alt="" href="#logo">
          Agency
        </NavbarLogo>
        <NavbarMenu
          {...(navLabel === null ? {} : { "aria-label": navLabel })}
          {...(navTitle === null ? {} : { "aria-labelledby": "nav-title" })}
        >
          {menus[menu]}
        </NavbarMenu>
        <NavbarAction
          data-test="toggle"
          {...(label === null ? {} : { "aria-label": label })}
        />
      </Navbar>
      <main className="flex flex-col gap-4 p-4">
        {navTitle !== null && <h2 id="nav-title">{navTitle}</h2>}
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

const root = document.getElementById("root");
if (new URLSearchParams(location.search).has("ssr")) {
  root.innerHTML = withoutServerWarning(() => renderToString(<Page />));
  window.hydrate = () =>
    hydrateRoot(root, <Page />, {
      onRecoverableError: (error) => console.error(String(error)),
    });
} else createRoot(root).render(<Page />);
