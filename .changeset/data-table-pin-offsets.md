---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

DataTable's pinned columns no longer cover each other or leave gaps. With two or more columns pinned to one side, each one after the first stuck at the sum of the pinned columns' `size`s before it, but the table lays its columns out by their content, so a pinned column often renders wider or narrower than its `size` (a collapsed widenable column is at least 230px while its text is longer, a widened one stays on one line from `md:` up). Then the next pinned column covered the end of the one before it, where its header's sort, widen and tooltip buttons sit, so a click or a tap on them landed on the other column, or it left a gap that unpinned content scrolled through. On the right this happened at rest.

- **Pinned columns stick at the widths they render.** Table measures its header's pinned cells as they render and resize, in the same measurement as its scroll padding, and sets each one's offset on its scroll box (`--table-pin-left-<n>` and `--table-pin-right-<n>`). DataTable's pinned cells stick at those, so pinned columns on one side touch at every scroll position, after a column is widened or collapsed, and when the window or the content changes their widths.
- **Server markup is unchanged.** Until the table is measured, on the server and before hydration, pinned cells fall back to the old offsets.
- **Pins wider than the box** no longer overlap either: they scroll with the table while they leave the other columns too little room (#381).

A column's `size` is a preferred width: the table's width still adds up the sizes, but its columns render as wide as their content needs. Props and types don't change.

The docs (EN/MS) describe a column's `size` as a preferred width: the table still lays columns out by their content, and pinned columns stick at the widths they render.
