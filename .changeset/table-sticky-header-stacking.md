---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

A DataTable with pinned columns and a height limit now keeps its sticky header on top while it scrolls. Pinned body cells painted over the header: its labels, its 2px rule and the controls in its pinned columns, so a click on Widen, Sort, Select all rows, Clear selection or a tooltip trigger there landed on a hidden row, and a focused control was covered. The last left- and right-pinned columns' cells also stuck to the top of the box once their rows scrolled past, piling up over the header and away from their rows.

- **TableHeader** is now `z-20`, above DataTable's pinned cells (`z-10`) and positioned content in a cell that sets no z-index of its own, such as the radio column's inputs or an Input in a plain Table.
- **Table**'s scroll wrapper is now `isolate`, so the table's stacking stays inside it. Pinned cells no longer paint over an app's own sticky bar when the page scrolls a table under it, with or without a height limit, and the raised header doesn't either. A `position: fixed` element rendered inside a table without a portal is now held inside the table's stacking too; the library's overlays portal to `<body>`, so they aren't affected.
- **DataTable**'s last pinned columns no longer carry a stray `top-0`, so pinned cells stick only to their side. The inset shadow along their inner edge is unchanged.

Scrolled sideways, pinned cells still stay above the unpinned cells that pass under them. At rest the table looks as before, apart from a few anti-aliased edge pixels.

**If you upgrade:**

- A `position: fixed` element you render inside a Table or DataTable without a portal, such as your own popup, now stacks within the table, so it can't rise above content after the table. Portal it to `<body>`, as the library's overlays do.
- Positioned content you put in a cell now passes under the sticky header unless you give it a z-index of 20 or more.

`full.css` in `@amerfathullah/myds-style` gains `z-20`.
