---
"@amerfathullah/myds-react": patch
---

The Navbar's mobile menu now ends inside the window when something above the Navbar pushes it down, such as the Masthead (#282). Below `xl:` (1280px), the menu's list starts at the bottom of the Navbar's `<header>` and was capped at 80% of the window's height, wherever it started. At the top of a page with a Masthead, the list's end could then run past the window's bottom: on phones in landscape, in zoomed desktop windows, and with the Masthead's explainer open. The page is scroll-locked while the menu is open, so nothing brought the last items into view, and Tab could focus an item below the window.

- **The list ends inside the window.** Its height is now the smaller of 80% of the window's height and the space below the header, so wherever there is room below the header, its end is on screen and its items scroll inside it. Where 80% already fits, the list keeps exactly the height it had. The cap follows the header wherever the page is scrolled when the menu opens, and as the window resizes or turns while it's open, and falls back to 80% wherever that space isn't measured yet.
- **Tab no longer clips a focused item's ring at the list's edges.** When Tab or Shift+Tab scrolls the list to an item, the item now stops 12px inside the list's edge, so its whole focus ring shows, and its outline in forced colours. Before, the item stopped flush against the edge, and the list cut off that side of its ring. PageDown and Space inside the list scroll a little less per step.

Server-rendered HTML doesn't change. The props, types and exports don't change.
