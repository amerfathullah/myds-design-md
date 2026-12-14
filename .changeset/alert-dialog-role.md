---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
---

AlertDialog is now an alert dialog (`role="alertdialog"`) for every Variant, including when `variant` is left out, instead of a plain dialog (#303). AlertDialogContent rendered Dialog's DialogBody, whose Radix content is `role="dialog"`, so screen readers couldn't tell a confirmation or an error from any other dialog, and `getByRole("alertdialog")` found nothing. Dialog stays `role="dialog"`.

- **Your role wins.** A `role` you pass to AlertDialogContent still replaces the default, for example `role="dialog"`.
- **Nothing else changes.** The name (from AlertDialogTitle), the description (from AlertDialogDescription, after an `aria-describedby` you pass), focus at open, Escape, a press outside, `dismissible`, `onDismiss`, the close cross, `closeLabel` and focus return work as before. Nothing changes visually, and props and types are the same.

**If you upgrade:**

- Update tests and CSS that select an AlertDialog as a dialog, such as `getByRole("dialog")` or `[role="dialog"]`. Select `alertdialog` instead.
- Move a form inside AlertDialogContent to Dialog, or pass `role="dialog"` to AlertDialogContent.
- Give every alert dialog an AlertDialogDescription holding its message, so screen readers read it with the title.

The AlertDialog docs (EN/MS) say when to use AlertDialog and when Dialog, ask for a description in every alert dialog, and list `role` in AlertDialogContent's props. Their first example gains a description, and the Dialog docs point to AlertDialog for confirmations and errors.
