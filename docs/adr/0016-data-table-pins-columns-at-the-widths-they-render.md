# DataTable pins columns at the widths they render, measured by Table

DataTable stuck each pinned column at an offset summed from TanStack's column sizes: `left: column.getStart("start")` or `right: column.getAfter("end")` (#288). But the table lays its columns out by their content, at a fixed total width of `getTotalSize()`. So a pinned column often renders wider or narrower than its `size`: a collapsed widenable column is at least 230px while its text is longer (ADR-0012), a widened one stays on one line from `md:` up, and header labels and buttons never wrap. Then the next pinned column on that side stuck in the wrong place.

- It covered the end of the column before it, where a header's sort, widen and tooltip buttons sit. With the docs' columns and `pin={{ left: ["name", "age"] }}`, Age stuck at 150px over a 230px Name: scrolled 100px, a click on Widen Name landed on Age's header. With `right: ["position", "name"]`, Name covered 80px of Position at rest, and Sort by Position took no clicks.
- Or it left a gap that unpinned content scrolled through: 36.2px with `left: ["age", "name"]` and Name widened.

Keyboard focus already slid the box clear of the pins, thanks to #287's scroll padding, so WCAG 2.2 SC 2.4.11 no longer failed. Pointer input, covered text and gaps were what remained.

Each pinned column now sticks at the sum of the widths that the pinned columns before it on its side render. **One measurement** produces both those offsets and #287's scroll padding: Table's before-paint measurement of its header's last row, with the same ResizeObserver.

- Table sets one custom property per sticky cell in that row on its scroll wrapper: `--table-pin-left-<n>`, counted from the left edge, and `--table-pin-right-<n>`, counted from the right edge, in DOM order. Each is the summed rendered widths of the sticky cells before it on that side.
- DataTable sets a pinned cell's `left` or `right` to `var(--table-pin-<side>-<n>, <TanStack's offset>px)`. `n` is the column's place in `getPinnedVisibleLeafColumns`, which is the order of those cells, counted from the outer edge for right pins. A group header or footer cell isn't in the last row: since #296, each part of a group, which pinning splits per region, reads its first leaf's offset on the left and its last leaf's on the right, so it follows the measured widths too.
- Table then reads the padding's reach from each sticky cell's resolved offset plus its width, after the offsets apply. A plain Table cell an author makes sticky at `left: 8px` still counts its 8px.

Figures are from headless Chromium 158 at 1280px, on 600px DataTables with the docs' columns and rows, on `main` (`d1b8a80`) and on a prototype of this change; #288's brief has the setups.

## Considered Options

- **A separate measurement in DataTable**, with its own layout effect and ResizeObserver, as the issue suggested: rejected. Table's layout effect and observer run before DataTable's. So after a resize with no React render, Table's padding was taken from the offsets DataTable had set the measurement before. With Name widened and the window resized 1280 → 700 → 1280px, the padding read 448.3px against a 300px reach, then 298.3px against 412.1px, leaving keyboard focus room to stop 114px under the pins. With one measurement the padding equalled the reach at every step: 412.1px, 300px, 412.1px.
- **Force pinned columns to their size**, with a `min-width` and `max-width` at the size and `overflow-hidden text-ellipsis`: rejected. Nothing overlaps, but:
  - Widen does nothing on a pinned column: Name stays 150px (180px in Storybook).
  - Text is cut harder: Name goes from 230px to 150px. At rest, 12,086px differ in the two-left-pin table, and 5,563px in the docs' Pinned Columns preview, which had no overlap.
  - A header wider than its size clips its own buttons: "Applicant name" lost its tooltip trigger and part of Sort.
- **`table-layout: fixed` while pinned**: rejected. Nothing overlaps, but every column renders at its size, unpinned ones too (Position 193px → 150px, Status 107px → 150px). Widen does nothing on any column, and headers clip their buttons as above. At rest, 1,148px to 13,784px differ even where nothing overlapped.
- **A `<colgroup>` with each column's size**, keeping automatic layout: rejected. A `<col>` width is a preferred width too, so the 80px overlap stays, and the other columns shrink further (Age 121px).
- **Feeding the measured widths back into TanStack's column sizing** (`setColumnSizing`): rejected. Nothing overlaps, but widths only grow, because a measured width becomes the cell's own `width`: after Widen and then collapse, Name stays 298px and the table 898px (750px before). The table also grows wherever a pinned column renders past its size, so the box scrolls further.
- **CSS alone**: rejected. A cell's offset depends on the widths of other cells in its row, which CSS can't sum (reasoned, not measured).

## Consequences

- DataTable's cells depend on Table's custom property names and on Table's rule for which cells are sticky: those in the header's last row whose computed `position` is `sticky`, on the side whose offset isn't `auto`.
- Table publishes offsets for any sticky header cells, even where nothing reads them.
- Until Table has measured, on the server and before hydration, a pinned cell falls back to TanStack's offset, so server markup resolves to the old offsets.
- In a box narrower than its pins, both sides took their true widths and overlapped each other. Since ADR-0022, they let go instead (#381).
- Pinned cells keep `width: column.getSize()`, the table keeps its `getTotalSize()` width, and its layout stays automatic. A column's `size` is a preferred width, as `DESIGN.md` and the docs now say.
- DataTable's and Table's props don't change. The change ships as a patch release of `@amerfathullah/myds-react`, since the old behaviour was a Defect (#288).
