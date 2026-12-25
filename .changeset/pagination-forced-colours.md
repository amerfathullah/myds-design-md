---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

Pagination now shows the current page under forced colours, as in Windows High Contrast. Its only mark was a fill, which forced colours paint as Canvas, and every page number drew the same box. Under forced colours, only the current page's number has a box now, and the others get one while hovered. Previous and Next keep theirs. Normal colours look the same as before.

**If you pass a `className` to PaginationNumber,** it still replaces the button's own classes, this one included. Add `forced-colors:not-hover:border-[Canvas]` to yours on the pages that aren't current.

`full.css` in `@amerfathullah/myds-style` gains `forced-colors:not-hover:border-[Canvas]`, and loses none.
