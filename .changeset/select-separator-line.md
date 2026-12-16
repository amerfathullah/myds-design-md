---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

SelectSeparator's line now shows in dark and under forced colours. It's a 1px `otl-gray-200` top border, as SelectFooter draws its line, so it's the colour of the panel's border and the footer's line in both themes and under forced colours. Before, it was a 1px box filled with `otl-divider`: in dark that's the panel's own `bg-dialog` colour, and forced colours paint a background as Canvas, the panel's colour, so the line didn't show. In light it's now `gray-200` where it was `gray-100`. Its size and place are unchanged: 1px tall, with the same margins, running edge to edge inside the panel's border.

**If you style the separator through `className`:**

- **A `bg-*` class no longer recolours the line.** A `border-*` colour does, such as `border-otl-gray-300`.
- **A height class no longer thickens the line.** A `border-t-*` width does, such as `border-t-2`. A height now adds space under the border, which a `bg-*` class fills.
- **A theme override of `--otl-divider` no longer reaches the line.** `--otl-gray-200` does, and it also colours the panel's border and the footer's line.

`full.css` in `@amerfathullah/myds-style` carries the new `h-0` class.
