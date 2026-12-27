---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
---

`Dialog` and `AlertDialog` now fit the screen, and scroll when their content is taller (#567). At 400% zoom, a dialog ran past the top and bottom of the screen, and nothing brought its title, actions or close button into view.

- **Height:** at most the screen's, less 18px at the top and bottom.
- **Keyboard:** Tab and Shift+Tab always bring the focused control into view, also when they go round from the last control to the first. The date pickers' calendar does this too.
- **Focus at open:** a dialog opens at its top. When its first control is out of view there, focus goes to the dialog itself. An `autoFocus`, or an `onOpenAutoFocus` that calls `preventDefault()`, still decides.

A dialog that fits looks and works as before, except that one of a line or two without padding is now 72px tall, to hold its close button, which stuck out of it. Check these in your own dialogs:

- **A dialog you made as tall as the screen** needs `className="max-h-none"` on `DialogBody` or `AlertDialogContent`.
- **Something placed past the dialog's edges** is now cut off, and scrolls into view. `className="overflow-visible"` shows it as before.
- **A part straight inside `DialogBody` that has its own `overflow-hidden` or `overflow-y-auto`** now shrinks when the dialog doesn't fit. Add `shrink-0` to keep its height.
