---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

A `className` or `style` on SelectValue now styles the value the trigger shows: the placeholder, the picked item's text or what `children` renders (#526). Before, the types accepted both and neither reached the page, because Radix drops them. `truncate`, for example, now shortens a long value in a trigger with a limited width.

- **A `<span>` around the value takes them.** It's there only when you pass one of the two, so other selects render the same markup as before. The label, the counter and the icon stay outside it, and `ref` and other props still go to the value's own element.
- **A `multiple` select without `children` ignores them,** as it shows only its counter.

**If you upgrade:** look for a `className` or `style` already on a SelectValue. It did nothing before, and now it shows.

The Select docs (EN/MS) list both props. The docs site's community form no longer passes SelectValue a `bg-danger-50`, which would have started to show.
