---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

Lists, menus, popovers, tooltips and toasts now show above an open dialog.

- **Inside a `Dialog` or `AlertDialog`** (#573), a `Select`, `Dropdown`, `Popover`, `Tooltip`, `DatePicker` or `DateRangePicker` opened behind the dialog, where nobody could see its options or press them. Each now opens above the dialog it's in. A dialog opened from a popover still covers the popover, and outside a dialog nothing changes.
- **Toasts** (#571) sat under the dialog's overlay, so a press on a toast's close button closed the dialog instead, with anything typed in it. A toast now shows above the dialog and closes on its own. On a short screen it can cover the dialog's buttons until it closes.
- **Your own `z-*`** in `className` still wins. In `SelectContent` and `DropdownContent` it now always does; before, `z-10`, for example, didn't.

If you raised one of these yourself to get it above a dialog, you can take that `z-*` out. If your app has a layer of its own that must cover toasts, it now needs a level above `z-[1100]`.
