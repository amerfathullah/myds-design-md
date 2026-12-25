---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

Closing a Dialog or an AlertDialog returns focus to what opened it. With several DialogTriggers, focus went to whichever mounted last, and the page could scroll there. With none, or once the opener had gone, focus dropped to `<body>`.

- **Several triggers:** focus returns to the one pressed.
- **A dialog you open by setting `open`:** focus returns to what had focus when it opened, such as the button that set `open`. If a Dropdown item opened it, focus returns to the Dropdown's trigger.
- **An opener that has gone,** as when the dialog deletes its row: focus moves to the next control, else the last one before it.
- **Focus moves without scrolling the page.**
- **Your `onCloseAutoFocus` wins.** If it moves focus or calls `preventDefault()`, the dialog leaves focus alone. Before, a dialog moved focus to its trigger unless you called `preventDefault()`.
- **A press on the overlay that leaves the dialog open,** with `dismissible={false}` or with the right mouse button, no longer drops focus to `<body>`.

No props or types change. If your tests or code expect focus on `<body>`, or on the last trigger, after a dialog closes, update them.

The docs (EN/MS) say where focus goes and how to send it elsewhere.
