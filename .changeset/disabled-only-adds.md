---
"@amerfathullah/myds-react": patch
---

Props you pass RadioButton, AccordionTrigger, CalloutClose, PaginationPrevious and PaginationNext no longer undo what the component does itself. A wrapper that forwards an optional prop it wasn't given, which passes `undefined`, no longer does either:

- **RadioButton and AccordionTrigger:** `disabled={undefined}` or `disabled={false}` no longer enables an option in a disabled RadioItem, or a section in a disabled AccordionItem or Accordion. Before, people could choose the option or open the section.
- **CalloutClose:** an `onClick` runs, and then the callout is dismissed. Before, any `onClick`, even `undefined`, stopped the dismissal. Call `event.preventDefault()` in it, or in its child's `onClick`, to keep the callout.
- **PaginationPrevious and PaginationNext:** `disabled={undefined}` or `aria-disabled={undefined}` no longer makes the part look enabled on the first or last page. `false` still does.

**If you upgrade:**

- **If you pass `disabled={false}` to enable one part of a disabled parent,** take `disabled` off the parent and put it on the parts to disable.
- **If your `onClick` on CalloutClose dismisses the callout itself,** such as by calling your `onDismiss` handler, that now happens twice. Remove your call.
- **If the child of a CalloutClose calls `event.preventDefault()`,** as a link with `href="#"` might, its click no longer dismisses the callout. Remove the call, or use a `<button type="button">`.
