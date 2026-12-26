---
"@amerfathullah/myds-react": patch
---

Closing a Dialog right after "Back" reopened it returns focus to the control that started the flow. On a busy page, focus could be lost to `<body>`: the two dialogs had each opened from the other, and each left it to the other to return focus.
