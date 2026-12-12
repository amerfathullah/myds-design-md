---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

DataTable's group rows now line up with their columns when columns are pinned. In a grouped header, a group cell stuck whenever any one of its columns was pinned, at `left: 0px` or `right: 0px`, and kept its span over the columns nobody pinned. Once the table scrolled sideways, or at rest when a right pin pushed cells to the box's edge, group labels sat over columns they don't head or never showed, a sticky group cell slid over the selection column's group-row cell, and a group's own tooltip trigger could be covered, even while focused.

- **Group rows split at the pinned edge.** With anything pinned, each header and footer row is built per pinned region: left, unpinned, then right. A group whose columns are pinned and unpinned, or pinned to both sides, splits into one part per region. Each part heads only its own columns, sticks with them at its first column's offset on the left or its last's on the right (the offsets Table measures), is as wide as their sizes, and repeats the group's label. The part over a side's last pinned column draws its shadow.
- **A group's controls render once,** in its first pinned part, or its first part if none is pinned, so a split group no longer has two Tab stops for one tooltip.
- **Unchanged without pins,** and for ungrouped tables with or without pins: the markup is the same.

A split group's label now repeats over each part, so a screen reader moving along the group row hears it once per part, and the columns under a part can render a little wider to fit its label. Group and placeholder header ids gain TanStack's `start_`, `center_` or `end_` prefix in a pinned table; column header ids don't change. Props and types don't change.

The docs (EN/MS) say that `pin` works with grouped columns, and the docs' and Storybook's grouped examples give the Application group an id of its own instead of its Status column's.
