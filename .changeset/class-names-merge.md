---
"@amerfathullah/myds-react": patch
---

A `className` or `onClick` you pass these parts now adds to their own, instead of replacing it:

- **`className`** on PaginationNumber, PaginationPrevious, PaginationNext, TabsCounter, MastheadHeader and MastheadTrigger merges with the part's own classes, and replaces only those it conflicts with. Before, any `className`, even `undefined`, removed them all: the current page lost its fill, for example, and MastheadTrigger its fill and focus ring.
- **`onClick`** on PaginationNumber runs, and then the page changes, as on PaginationPrevious and PaginationNext. Call `event.preventDefault()` in it to stay on the page. Before, any `onClick`, even `undefined`, stopped the page changing.

**If you upgrade:**

- **If your `onClick` on PaginationNumber calls `onPageChange` itself,** it's now called twice. Remove your call, or call `event.preventDefault()` in the handler.
- **If your `className` restyled one of these parts from scratch,** the part's own classes now stay under yours. To take one away, pass a class that conflicts with it, such as `bg-transparent` for the current page's fill. The Masthead parts' classes with a breakpoint, such as MastheadTrigger's `sm:bg-transparent`, still beat a plain class of yours from that breakpoint up, so pass `sm:bg-*` too.
