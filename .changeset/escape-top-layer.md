---
"@amerfathullah/myds-react": patch
---

An Escape pressed right after a layer opens over another now closes only the one on top (#405). A new layer took a moment to take over Escape, and longer while the page was busy, such as on a slow device. Until then Escape closed the layer below: cancelling a menu in a Dialog closed the whole Dialog, and a menu or picker opened over a toast closed the toast, unread.

- **On React 18,** this covers Dropdown, Select, Dialog and AlertDialog, and the date pickers.
- **On React 19,** only a Dialog or AlertDialog opened over another layer was affected, and is fixed. The others already worked.

The props and the markup don't change.
