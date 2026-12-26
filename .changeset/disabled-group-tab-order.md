---
"@amerfathullah/myds-react": patch
---

Tab and Shift+Tab now skip a Radio or TabsList in a `<fieldset disabled>` (#429). Radix leaves the group out of the Tab order only when each option's own `disabled` prop is set, and a disabled fieldset sets none. So Tab stopped on the radio group or the tab list itself, which showed no focus and did nothing.

- **The group is skipped while every option in it is disabled,** whatever disables them: a fieldset around it, one disabled after mount, or a mix of a fieldset and props. A tab panel is still a Tab stop.
- **It comes back as soon as one option is enabled,** even when neither Radio nor TabsList renders again, such as when the fieldset is enabled by script. A group in the first `<legend>` of a disabled fieldset, which the browser leaves enabled, keeps its stop.
- **Your own `tabIndex` on Radio or TabsList still wins,** and refs work as before.

The props and the server-rendered HTML don't change: the browser takes the group out once React has mounted it.
