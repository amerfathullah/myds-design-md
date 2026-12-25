# Escape always closes a dialog, and `dismissible` covers only a press outside

DialogBody, which AlertDialogContent renders, has two props from upstream: `dismissible` and `onDismiss`. The docs said `dismissible={false}` prevents users from dismissing the dialog, and that `onDismiss` handles "the dismiss event". What the code did was different (#304). Since upstream moved the close cross to `hideClose`, `dismissible={false}` has only stopped a press outside: Escape, the cross and every DialogClose or AlertDialogClose still closed the dialog. Escape was also the only way of closing it that never called `onDismiss`, because DialogBody composed the author's `onInteractOutside` and DialogClose's `onClick` with its own handlers (#135) but passed `onEscapeKeyDown` straight to Radix's `Dialog.Content`, which closes the dialog without reading either prop. The docs' own Dismissible example, whose `onDismiss` alerts, showed no alert after Escape. So the props now mean what the code mostly did. `dismissible` is whether a press outside closes the dialog, `true` by default. Escape, the close cross and every DialogClose or AlertDialogClose close it whatever `dismissible` is. `onDismiss` runs whenever the user closes the dialog by any of those four, before `onOpenChange(false)`, even when a controlled parent then keeps `open` true. It doesn't run when the author changes `open`. DialogBody composes the author's `onEscapeKeyDown` with a handler that calls `onDismiss`, as it composes `onInteractOutside`: the author's runs first, and if it calls `preventDefault()`, the dialog stays open and `onDismiss` isn't called.

Escape stays because:

- The APG's Dialog (Modal) pattern says "Escape: Closes the dialog.", and its Alert and Message Dialogs pattern refers to it for the keyboard.
- WCAG 2.1.2 No Keyboard Trap accepts focus kept inside a modal dialog when the user knows how to leave it, and its Understanding document counts Escape as a standard way out. A dialog with `hideClose` and no DialogClose has no other keyboard way out. The accessibility guide says "Keyboard traps must be avoided".
- Radix's own AlertDialog (`@radix-ui/react-alert-dialog`) blocks presses outside and leaves Escape to close it.

## Considered Options

- **`dismissible={false}` also blocks Escape**: rejected. It matches the docs' old wording, but it goes against the APG pattern, and it traps keyboard users in a dialog with `hideClose` and no DialogClose: measured, Escape, Tab and Enter all left such a dialog open. An author who must stop Escape can already call `preventDefault()` in `onEscapeKeyDown`, and should keep a visible way out.
- **Docs only**, saying Escape always closes the dialog: rejected. It fixes the wording of `dismissible`, but `onDismiss` would still skip Escape, so the docs' own example would stay wrong, and authors who reset state in `onDismiss` would still go out of step when keyboard users close the dialog the way they try first.
- **A `closeOnEscape` prop**: rejected. It would do what `onEscapeKeyDown` with `preventDefault()` already does, and it would make the keyboard trap above a one-prop setting.

## Consequences

- `onDismiss` now runs on Escape, once, after the author's `onEscapeKeyDown` and before `onOpenChange(false)`. In nested dialogs, Escape closes only the top one, and calls only its `onDismiss`, because Radix listens for Escape on the top layer only.
- Escape still closes a `dismissible={false}` dialog, as it did. Nothing else changes: presses outside, the cross, DialogClose, focus, `aria-hidden`, markup and pixels are as before. DatePicker and DateRangePicker render DialogBody below `lg:` with no `onDismiss`, so they don't change.
- This contrasts with ADR-0009, where CookieBanner ignores Escape because a page region isn't a dialog. Dialog and AlertDialog are dialogs, so Escape closes them.
- While a dialog animates closed, a second Escape calls `onDismiss` again, as a second press on the cross, a DialogClose or the overlay already does. That is #491. A press on the overlay that leaves the dialog open used to drop focus to `<body>`. Since #492 focus stays where it was, because the overlay prevents its `mousedown`'s default.
- DESIGN.md's Dialog / Alert dialog entry doesn't describe dismissal and isn't changed.
- The change ships as a patch release of `@amerfathullah/myds-react`, as #135's `onDismiss` changes did: no type changes, and Escape closes the same dialogs it closed. The changeset tells authors who relied on `dismissible={false}` to block Escape that it never did, and that `preventDefault()` in `onEscapeKeyDown` does.
