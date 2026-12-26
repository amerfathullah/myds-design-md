---
"@amerfathullah/myds-react": patch
---

In the Navbar's mobile menu, below `xl:` (1280px), the mouse no longer opens, switches or closes dropdowns (#480). With one dropdown open, moving the mouse to another's trigger switched to that one at once. The first dropdown's items went and the list moved up, so a click where the trigger had been could follow a link inside the second dropdown. A mouse only resting on a trigger opened its dropdown, and one leaving the menu closed it. This affected a mouse or trackpad in a window narrower than 1280px.

- **In the mobile menu,** a click, a tap, Enter or Space on a trigger opens its dropdown and closes the other, and the next closes it. The mouse moving does nothing.
- **From `xl:` up,** nothing changes: hover opens, switches and closes the desktop menu's dropdowns.

Touch already worked this way. The props and the server-rendered HTML don't change.
