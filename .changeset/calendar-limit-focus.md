---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

In DatePicker's and DateRangePicker's calendars, pressing previous or next until it reaches `minYear` or `maxYear` no longer drops focus to `<body>`. The button keeps focus: until focus moves on, it's `aria-disabled="true"` instead of `disabled`, looks the same, and does nothing. This applies to the day view's month buttons and the month view's year buttons. No props or types change.

**If you upgrade:** tests that expect `disabled` on the calendar's previous or next straight after a press on it should expect `aria-disabled="true"` until focus leaves it.

The docs (EN/MS) say so.
