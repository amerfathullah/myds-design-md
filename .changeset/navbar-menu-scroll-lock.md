---
"@amerfathullah/myds-react": patch
---

The Navbar's mobile menu, below `xl:` (1280px), now scrolls with the mouse wheel and touch, and pinch zoom works while it's open (#281). The menu's list stops at 80% of the window's height and scrolls past that, but the menu's scroll lock cancelled every wheel, swipe and pinch on the page, the list's included. So in a menu taller than that, such as one with an open dropdown on a phone held sideways, or in a zoomed-in browser window, the items below the cut could be reached only with Tab.

- **The list scrolls.** The wheel and a swipe over the list scroll it to both ends. At either end, a further wheel or swipe doesn't scroll the page.
- **The page stays put.** Wheels and swipes over the overlay and the header are still cancelled, so the page behind the menu doesn't scroll. Closing the menu releases the lock, as before.
- **Pinch zoom works over the menu.** A pinch over the list or the overlay zooms the page, and ctrl and the wheel there are no longer cancelled. Over the header both stay blocked while the menu is open.
- **React 18 no longer warns.** On React 18's development build, opening the menu no longer logs "Function components cannot be given refs".

The props, types, classes, the menu's DOM and server-rendered HTML don't change.
