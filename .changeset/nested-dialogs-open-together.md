---
"@amerfathullah/myds-react": patch
---

Fix nested dialogs that mount open together. With `@radix-ui/react-portal` 1.3, which a new install of this package can already bring in, the outer Dialog or AlertDialog was painted over the inner one, which held the focus but couldn't be seen. The inner dialog is on top again.
