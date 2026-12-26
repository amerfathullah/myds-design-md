---
"@amerfathullah/myds-react": patch
---

Select's and Dropdown's triggers show the focus ring only after a keyboard close. After a click, a tap or a press-drag-release closes the list or menu, focus still returns to the trigger, now without the ring, including on a Button used as a `DropdownTrigger`.

- **A trigger that already showed the ring when it opened keeps it.** That's the case if someone tabs to it, then opens it with Enter or a click.
- **Pressing Shift, or typing a letter in a Select, doesn't bring the ring back** after such a close. Tab away and back does, as on TabsTrigger.
- **Your own `onCloseAutoFocus` and `onInteractOutside` still run first**, and `preventDefault()` in them works as before.
