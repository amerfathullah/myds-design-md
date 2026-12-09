---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

Table's and DataTable's scroll box now keeps keyboard focus clear of its sticky header and pinned columns. Before, Shift+Tab up through a height-limited table, or Tab and Shift+Tab across a pinned DataTable that scrolls sideways, could leave the focused control entirely under the header or a pinned column, where it couldn't be seen (WCAG 2.2 SC 2.4.11). `focus()` on a cell under the header didn't scroll it into view, and `scrollIntoView()` on a row put its top under the header.

- **The scroll box is padded by what sticks inside it.** Table measures its sticky header's height and, in a DataTable, the pinned columns' widths as they render and resize, and pads its scroll box by each plus 4px, and by 4px at the bottom (`scroll-padding`). So focus, `focus()` and `scrollIntoView()` stop a control clear of them, its focus ring included.
- **Nothing moves at rest.** Rendering, wheel scrolling, `scrollTop`/`scrollLeft` and clicks land where they did. PageDown and Space now scroll about a header's height less per step, Tab onto a pinned control can slide the unpinned columns sideways, and Tab into the header of a scrolled table scrolls it back up.
- **A control can still straddle a pinned column's edge** and stay partly covered: browsers don't scroll sideways for a control that is partly in view.
- **To turn it off,** pass `scroll-p-0` in Table's or DataTable's `className`, or `scroll-pt-0` and the like for one side.
- **`full.css`** in `@amerfathullah/myds-style` gains the wrapper's `scroll-pt-[calc(var(--table-header-height)+4px)]`, `scroll-pr-[calc(var(--table-pin-right)+4px)]`, `scroll-pb-1` and `scroll-pl-[calc(var(--table-pin-left)+4px)]`.
