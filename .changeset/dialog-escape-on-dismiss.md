---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

Escape now calls `onDismiss` on DialogBody and AlertDialogContent, as the close cross, a DialogClose or AlertDialogClose and a press outside already did (#304). Escape closed the dialog without it, so an `onDismiss` that resets a form or cancels a pending step went out of step when keyboard users closed the dialog the way they try first.

- **Order.** Your `onEscapeKeyDown` runs first. Unless it calls `preventDefault()`, `onDismiss` runs, then `onOpenChange(false)`, and the dialog closes. With `preventDefault()`, the dialog stays open and `onDismiss` isn't called.
- **Nested dialogs.** Escape closes only the top dialog, and calls only its `onDismiss`.
- **`dismissible` is unchanged.** It is whether a press outside closes the dialog, `true` by default. Escape, the close cross and every DialogClose or AlertDialogClose close it either way, as the WAI-ARIA dialog pattern expects. `onDismiss` doesn't run when you change `open` yourself.
- **Nothing else changes.** Presses outside, the close cross, DialogClose, focus, markup, pixels, props and types are as before.

**If you upgrade:**

- An `onDismiss` now also runs on Escape. If yours did something only a press outside or a close button should do, check it still fits.
- `dismissible={false}` never blocked Escape. To keep a dialog open on Escape, call `event.preventDefault()` in `onEscapeKeyDown`, and keep a visible way to close it, so keyboard users aren't trapped.

The Dialog and AlertDialog docs (EN/MS) and Storybook say what `dismissible` and `onDismiss` cover, and ADR-0018 records the decision.
