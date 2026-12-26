---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

When one Dialog or AlertDialog opens another as it closes, closing the last one returns focus to the control that started the flow. Before, focus dropped to `<body>`.

- **Any number of steps,** a "Back" button included, whether you close each step's dialog or stop rendering it.
- **From a popover of your own,** such as Radix's: if it closes as the dialog opens, focus returns to the popover's trigger.
- **If the control that started the flow has gone,** focus moves to the next control, else the last one before it.
- **Nested dialogs** return focus as before, and your `onCloseAutoFocus` still wins.

No props or types change.

The docs (EN/MS) say where focus goes.
