---
"@amerfathullah/myds-react": patch
---

A NavbarMenuDropdown that has keyboard focus on one of its items now stays open while the mouse moves (#295). Before, the mouse arriving on another dropdown's trigger opened that one at once, and the mouse leaving the open dropdown closed it 150ms later, whatever opened it. The focused item was then removed and focus fell to `<body>`: no ring showed, the arrow keys did nothing, and the user lost their place. A nudge of a mouse or trackpad, or a pointer only passing by on its way elsewhere, was enough. It happened in the desktop menu and in the mobile menu below `xl:` (1280px), with one dropdown or several.

- **While keyboard focus is on a dropdown's item,** the mouse moving onto another dropdown's trigger doesn't open it, and the mouse leaving the dropdown doesn't close it. A click on another trigger still opens that dropdown.
- **Everything else works as before.** Once focus leaves the items, by Tab, Escape or a click, hover opens, switches and closes dropdowns again. Escape still closes the dropdown and focuses its trigger. Hover is unchanged while focus is on a trigger, on a plain item, or elsewhere on the page, an open Accordion included. Touch and pen were never affected.
- **Focus a click put on an item doesn't hold the dropdown,** so for a mouse user who clicks an item that stays on the page, the dropdown still closes when the mouse leaves it.

**Known limits.** The mouse can still close a dropdown, or open another, through a timer it started before keyboard focus reached an item:

- The mouse leaves a dropdown, and ArrowDown moves into its items within 150ms. The dropdown still closes, as it did before, unless the mouse comes back onto the dropdown's trigger or items within that time.
- Below `xl:`, the mouse rests on a second trigger with nothing open, and Enter and ArrowDown open the first and move into it within 200ms. The second dropdown still opens. Before, opening the first moved the second trigger from under the mouse, which cancelled the timer, so this one case can now lose focus where it didn't.

If hover opened the dropdown before keyboard focus held it, the first hover back onto its trigger after Escape may not reopen it. The next one does.

The props and the server-rendered HTML don't change.
