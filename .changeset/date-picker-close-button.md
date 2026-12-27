---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
---

`DatePicker` and `DateRangePicker` now show a Close button under the calendar on small screens (#485). Below `lg:` the calendar opens in a dialog, and nothing on screen said how to leave it without picking a date: only Escape or a tap outside closed it.

- **The button** closes the calendar, returns focus to the button that opened it and leaves the value alone. It comes last in the Tab order, so the calendar still opens with focus on the same day.
- **New `closeLabel` prop** on both pickers, for the button's text. It defaults to "Close", or "Tutup" with `locale="ms"`.
- **Short screens:** the dialog is no longer taller than the screen, which cut off the calendar at 400% zoom and on phones held sideways. The calendar scrolls, and the button stays in view.

From `lg:` up, where the calendar opens in a popover, nothing changes.

If your tests find the calendar's buttons by position, count the new one, last in the dialog.
