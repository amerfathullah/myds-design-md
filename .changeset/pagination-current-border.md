---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

Pagination's current page can now be seen in both themes. It was set apart only by a fill at 1.10:1 against the page in light and 1.19:1 in dark, and in dark a hovered page had the same fill.

- **The current page now has a 1px `bg-black-700` border and a `txt-black-900` number.** The border contrasts at least 9.5:1 with the page and the fill in both themes, and stays while the page is hovered. The fill stays too.
- **Everything else looks the same as before:** the button's size, the other page numbers, Previous and Next, focus rings and forced colours.
- **To recolour the border or the number,** pass PaginationNumber a `className` such as `border-danger-600 text-txt-danger` on the current page. `border-transparent` hides the border in normal colours, and forced colours still paint it. If your `className` already sets a fill, the current page now has the border around it.
- **This departs from the design guideline,** whose Pagination images draw no border on the current page. DESIGN.md records it as a Divergence. The develop docs (EN/MS) say the current page keeps its border and fill whatever its `aria-current`.

`full.css` in `@amerfathullah/myds-style` gains `border-bg-black-700`, and loses nothing.
