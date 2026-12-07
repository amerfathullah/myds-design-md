---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

A focused control's ring, and its outline under forced colours, now shows on all four sides beside a neighbour that fills. A neighbour that paints later, because it comes later in the page or is positioned, painted over the side of the ring that faced it:

- **Calendar, and so DatePicker and DateRangePicker.** A day beside or above the selected day, a range's start, most days inside a range, a day above an outside day in the range, a month or year beside the selected one, and a day next to the one under the pointer lost one or two sides. The day, month and year buttons are now `relative z-10` while focused, by keyboard or not, and the Calendar's root is `isolate`, so a focused day doesn't paint over a page's sticky header.
- **Navbar's mobile menu.** The item above an open dropdown's trigger lost its bottom side to the trigger's open or hover fill, and the item below the dropdown its top side to a hovered last sub-item. The dropdown's item is now `relative` only from `xl:` up, where the desktop panel needs it, and its trigger is `relative` while focused, so a hovered item below it doesn't cover its ring. The desktop menu is unchanged.
- **Input.** A Button passed as an `InputAddon asChild` lost the side of its ring that faces the field. InputAddon is now `relative z-10` while anything in it has focus, and the Input's outer wrapper is `isolate`, so a focused addon doesn't paint over a sticky header or a pinned column.

Nothing changes while no control has focus. An author's `classNames.day_button` still replaces the day button's classes whole, lift included.

`full.css` in `@amerfathullah/myds-style` gains `focus:relative`, `focus:z-10`, `isolate` and `xl:relative`.
