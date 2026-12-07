---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

A focused control at the edge of a box that clips its overflow now shows its whole ring, and its whole outline under forced colours:

- **Navbar's mobile menu.** Below `xl:`, an open dropdown's items ran 12px past the dropdown to the list's scrolling edge, which cut off the right side of their links' rings, and their hover fill ran to the list's border. They now end where the top-level items do, 12px inside it. Their indent and text don't move, and the desktop menu is unchanged. The dropdown item is `w-auto` below `xl:`, so a `w-*` in your own `className` still wins.
- **Calendar's year view, and so DatePicker's and DateRangePicker's.** The years in the first and third columns lost their left or right side to the year grid's scroll box, and a year the keyboard scrolled to its top or bottom lost that side. The scroll box now keeps 4px clear on each side of the grid (`-mx-1 px-1`), without moving it, and the year buttons are `scroll-my-1`. At rest, the only change is that the selected year's shadow shows when it's in the first column.
- **DataTable docs.** A link, button or other focusable control at the start of a cell loses the left side of its ring in the first column, in a widenable column that isn't widened, and after a left-pinned column. The Pinned Columns section (EN/MS) now gives such a column a 4px inset, `meta: { className: { cell: "pl-1", header: "pl-1" } }`, and the `ColumnDef` props table and the type's own documentation describe `meta.className`. DataTable's classes are unchanged.

`full.css` in `@amerfathullah/myds-style` gains `scroll-my-1`, and `pl-1`, so the docs' inset works without Tailwind too.
