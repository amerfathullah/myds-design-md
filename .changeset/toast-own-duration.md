---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

`toast()` takes `duration`, the time in milliseconds before that toast closes (#392). Before, only `AutoToast` took one, for all its toasts.

- **Keep one toast open:** `toast({ variant: "error", title: "Error: Your draft wasn't saved", duration: Infinity })` stays until the user closes it, with no countdown bar. Use it when the toast is the only place an error shows.
- **A toast's own `duration` wins** over `AutoToast`'s. Without either, every toast still closes after 5 seconds, an `error` too.
- **In a toaster you compose by hand,** pass each event's `duration` to its ToastRoot, as the docs' Advanced Usage toaster now does: `<ToastRoot duration={event.duration}>`. Without it, a `duration` passed to `toast()` has no effect.

The docs (EN/MS) have a new Duration section on the Toast page, which says when to keep a toast open.
