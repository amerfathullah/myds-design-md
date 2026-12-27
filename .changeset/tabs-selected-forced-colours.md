---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

Tabs now show which tab is selected under forced colours, as in Windows High Contrast. In every variant and size, the selected tab has a 2px line under its label, as wide as the tab's content, in the text colour. The `line` variant's baseline shows there too. Before, every mark of the selected tab was a background (the `line` bar, the `pill` and `enclosed` fills), and so was the baseline. Forced colours paint a background as Canvas, so once focus left the list, the selected tab looked like the others. The new line is a border, which forced colours paint even while it's transparent, as it is on the `line` variant. The baseline is now a border, in the same place and colour. In normal colours, the `line` variant looks the same as before.

**If you style TabsTrigger or a `line` TabsList through `className`:**

- **An `after:` class on TabsTrigger now styles the new line's `::after`,** which is absolutely positioned and has no height. Content you add with one, such as `after:content-['*']`, no longer takes up space in the tab.
- **A `before:bg-*` class on a `line` TabsList no longer recolours the baseline.** A `before:border-*` colour does, such as `before:border-primary-600`. As with `before:bg-*` before, a colour whose class comes earlier in the stylesheet than `otl-gray-200`'s, such as `danger-600`, has no effect.
- **A `before:h-*` class on a `line` TabsList no longer thickens the baseline.** A `before:border-b-*` width does, such as `before:border-b-2`.

`full.css` in `@amerfathullah/myds-style` gains `after:border-transparent`, `after:bottom-0.5`, `after:h-0`, `after:inset-x-2.5`, `after:inset-x-3`, `before:border-b`, `before:h-0` and `data-[state=active]:after:border-b-2`, and loses `before:bg-otl-gray-200` and `before:h-[1px]`.
