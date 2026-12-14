---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
---

A DialogFooter or AlertDialogAction with `align="start"` now gives Tab, screen readers and focus at open its actions in the order the screen shows them (#302). `start` draws its children last to first, with `action` after them, at the far right, or at the bottom below `sm:`. It used to do that with `flex-row-reverse` and `flex-col-reverse`, which move only the boxes, so Tab ran right to left (bottom to top on small screens), screen readers read the secondary action before the primary, and focus at open landed on the second action shown, or on `action`, shown last. It now renders its items in the order it draws them, and uses `sm:flex-row flex-col`, like `end` and `full`.

- **The look is unchanged** for the docs' examples. Arrays and Fragments among the children or in `action` are opened, so their items keep their places. A run of text, such as JSX `Step {n} of 3`, keeps its own order.
- **Focus at open** on a `start` footer is now the first action shown, usually the primary, as on `end` and `full`.
- **The DOM order changes** on `start` footers: the actions come in the order they're shown, and `action` after them.
- **Drawn like a row that isn't reversed:** a `justify-*` class in the footer's `className` packs the actions to the side it names, and a row too wide for the dialog overflows at the right. A component of your own that renders several actions is one child, so its actions are drawn in the order it renders them, no longer reversed.
- Changing `align` while the dialog is open moves the actions, so a focused action keeps focus and a checked checkbox in `action` stays checked.

`end`, `full` and the default render the same DOM and server markup as before. Props, types and names are unchanged.

**If you upgrade:**

- In a dialog whose primary action can't be undone, such as deleting something, open on the safer action: pass `onOpenAutoFocus` to `DialogBody` or `AlertDialogContent`, call `event.preventDefault()`, and focus it.
- Update tests and CSS that rely on the order of a `start` footer's actions, such as `:first-child` selectors.
- Check a `start` footer that passes a `justify-*` class, or a component that renders several actions, where they're now drawn.

The Dialog and AlertDialog docs (EN/MS) say how `start` orders its actions, and the AlertDialog docs show how to open a destructive dialog on its safer action.
