---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

Dismissing a Callout no longer drops focus to `<body>`. When the `dismissible` cross or a `CalloutClose` dismisses the callout while focus is inside it, focus moves, without scrolling, to the first control after the callout's place, else the last one before it, whether a key, a click or a tap dismissed it. In a dialog or a popover, only its own controls count, else the dialog or popover itself takes focus. With nothing on the page to take it, focus stays on `<body>`.

- **Your `onDismiss` wins.** If it moves focus, focus stays where it put it. If it swaps the callout for other content, such as a button that shows it again, focus goes to that content, and if it unmounts the Callout, focus goes to what follows.
- **Nothing else changes.** No props or types change, and the markup and styles are the same. The root's ref gets the same calls as before, including a React 19 callback ref's cleanup.

The docs (EN/MS) say where focus goes after a dismissal, and ADR-0019 records the rule for every component that removes the element that has focus.
