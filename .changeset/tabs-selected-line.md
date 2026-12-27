---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

The selected `pill` or `enclosed` tab can now be seen in both themes. It was set apart by a fill at 1.10:1 to 1.19:1, on `enclosed` a border as faint, and a text colour that a hovered tab has too. In dark, that colour is 2.56:1 from the other tabs'.

- **The selected tab now has a 2px line under its label,** in `txt-primary`, inside the tab and as wide as its content. It contrasts at least 4.7:1 with the tab's fill in both themes. It's the line that forced colours already paint, now coloured in normal colours too. The fills, the `enclosed` tab's border and the text colours stay. The `line` variant looks the same as before.
- **An `enclosed` tab is 4px narrower,** at the same height. An empty `::before` pushed its label 4px towards the tab's end. Without it, the label has the same space on both sides, and the line sits right under it.
- **To recolour the line,** pass TabsTrigger a `className` with `!`, such as `data-[state=active]:after:border-danger-600!`. `data-[state=active]:after:border-transparent!` hides it in normal colours, and forced colours still paint it.
- **This departs from the design guideline,** whose Tabs images draw no line on these two variants. DESIGN.md records it as a Divergence, and the Tabs docs pages (EN/MS) describe the line.

`full.css` in `@amerfathullah/myds-style` gains `data-[state=active]:after:border-txt-primary`, and loses `before:py-2` and `before:py-2.5`.
