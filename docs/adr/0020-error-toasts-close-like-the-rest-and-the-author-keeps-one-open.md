# Error toasts close like the rest, and the author keeps one open

An error toast closes after 5000ms, like a toast of every other Variant, and `toast()` had no way to keep one open (#392). An author could only set `duration` on AutoToast, for all its toasts, or compose the toaster by hand. Yet the design guideline says an error "requires resolution before proceeding", and the APG's Alert pattern says "to avoid designing alerts that disappear automatically". WCAG 2.2 SC 2.2.1 Timing Adjustable covers a toast whose message the user "has no other means of discovering", in its Understanding document. So whether a closing error toast is a barrier depends on whether the error also shows somewhere that stays. The library can't tell, but the author can. So every Variant keeps the 5000ms default, `ToastEvent` gains `duration`, and the docs say to show an error where it stays, or, when the toast is the only place, to pass `duration: Infinity`.

## Considered Options

- **`error` toasts stay until they're closed, by default**: rejected. They pile up when a user tries the same form again. Measured in Chromium, three of them cover 31% of the height of a 375×667 window, 63% at 667×331 and 82% at 320×256 (400% zoom). Six cover about 90% of the last two, and the oldest are cut off. A single toast can cover the button at the bottom of a phone's page, and one that stays blocks it until it's closed. The guideline also draws the error toast with a countdown bar, so it would be a new Divergence. An author who also shows the error beside its field would pay for all of this and gain nothing.
- **A longer default for `error`**, such as 10 seconds: rejected. No fixed time is enough for everyone, and it still diverges from the guideline.
- **`warning` stays too**: rejected with `error`. The guideline's uses for a warning don't stop the user (ADR-0014).
- **A new prop**, such as `persistent`: rejected. ToastRoot and AutoToast already take `duration`, and `Infinity` already keeps a toast open without a bar.

## Consequences

- The order, highest first: a toast's own `duration` (in `toast()` or on a hand-composed ToastRoot), then AutoToast's or ToastProvider's, then 5000ms. A `duration` of 0 counts as none, as it does for Radix.
- A toaster composed by hand passes each event's `duration` to its ToastRoot. The docs' Advanced Usage toaster does.
- Radix pauses every toast's timer while the pointer or the focus is on any toast, and while the window isn't focused. Whether that pause alone meets SC 2.2.1 isn't settled here, and the docs don't rely on it.
- A toast that stays while a dialog is open sits above it (ADR-0021), and can cover the dialog's buttons on a short screen until it's closed.
- Nothing merges or limits repeated toasts, so the docs say not to keep every error open.
