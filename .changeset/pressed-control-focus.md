---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

Pressing a control that then goes, hides or turns off no longer drops focus to `<body>`.

- **Pill:** when `onDismiss` removes the pill, at once or later, focus moves from its button to the next control, such as the next pill's button, else to the last one before it. If `onDismiss` moves focus itself, focus stays there.
- **SearchBarClearButton:** after your `onClick`, focus moves to the bar's input, also when you always render the button. If your `onClick` moves focus itself or calls `preventDefault()`, it doesn't.
- **PaginationPrevious and PaginationNext:** a press that reaches the first or last page leaves focus on the button. Until focus moves on, it's `aria-disabled="true"` instead of `disabled`, looks the same, and does nothing. This includes a `<button>` or a MYDS `Button` as an `asChild` child.
- **DataTable:** "Clear selection" moves focus to the next control, such as the first row's radio, without selecting it.

Focus moves without scrolling the page. No props or types change.

**If you upgrade:**

- Tests or styles that expect `disabled` on Previous or Next straight after a press on it should expect `aria-disabled="true"` until focus leaves it.
- Style a `<button>` of your own, as an `asChild` child, for `aria-disabled` as well as `disabled`.

The docs (EN/MS) say where focus goes.
