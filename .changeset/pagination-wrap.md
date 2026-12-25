---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

Pagination now fits phone widths. A list of page numbers that doesn't fit on one row wraps onto the next, each row centred. Before, it ran past both edges of the page, and on a phone the previous button could sit where no scrolling or tap reached it. AutoPagination's `simple` and `full` types wrap too, below `sm:` only, so longer labels, such as the Malay "Halaman 2 daripada 20", are no longer cut off. Lists that fit on one row look the same as before.

**If you build a list from the parts:**

- **To keep it on one row,** pass `flex-nowrap` to PaginationContent. A list whose text used to wrap inside its items now moves items to a second row instead, and `flex-nowrap` undoes that too.
- **A PaginationContent wider than its items,** such as one with `w-full`, now centres them, and one with `flex-wrap` centres its rows. Pass `justify-start` to keep them at the start.

`full.css` in `@amerfathullah/myds-style` gains `sm:flex-nowrap`, and loses none.
