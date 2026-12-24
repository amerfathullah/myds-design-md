---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

The Navbar's mobile menu, below `xl:` (1280px), now opens inside NavbarMenu's `<nav>`, so its links are in the page's navigation landmark (#316). Before, the menu's panel was at the end of `<body>`. Its links were in no landmark, and screen readers listed a "Main" navigation landmark with nothing in it.

- **The menu's links are in "Main".** So are an open dropdown's. An `aria-label` or `aria-labelledby` on NavbarMenu names the landmark that holds them. The menu's panel is still a dialog named after the toggle.
- **No empty landmark while the menu is closed.** Below `xl:`, the `<nav>` is hidden until the menu opens. People who move by landmark find it once they open the menu with the toggle, which stays in the `<header>`.

**If you upgrade:** the panel is no longer a child of `<body>`. Update CSS or tests that look for it there, such as `body > [data-radix-popper-content-wrapper]`. Check CSS and tests that match descendants of `header` or `nav` too, such as `nav a`: below `xl:` they now match the open menu as well. The panel also inherits text styles you set on the Navbar, and shares the header's layer (`z-50`), where it had its own (`z-40`), so the header's thin shadow no longer falls on the top of the menu's list.

If your `classNameNavDesktop` shows the menu bar's list below `xl:`, it no longer shows there while the mobile menu is closed, as the `<nav>` around it is hidden.

The menu's position, size, scrolling and keyboard use don't change, and from `xl:` up nothing changes. The server-rendered HTML changes only in the `<nav>`'s new `max-xl:invisible` class. The props, types and exports don't change. `full.css` in `@amerfathullah/myds-style` gains `max-xl:invisible`.

The docs (EN/MS) say that the mobile menu opens inside the `<nav>`, and that the `<nav>` is hidden while the menu is closed.
