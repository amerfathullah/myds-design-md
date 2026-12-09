---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars no longer drop focus to the page when one of their own buttons is pressed. Pressing the caption's month or year, previous or next, or a month or year in the month and year views, by keyboard or mouse, left no control focused: in the popovers focus fell to `<body>`, and in the mobile dialogs it fell to the dialog itself, which showed the browser's default outline. A popover in that state also stopped closing when focus later moved outside it. A parent that re-rendered while the calendar was open dropped focus the same way from the caption and from previous and next.

- **Previous, next and the caption's toggles keep focus.** The calendar no longer remounts its controls on every render, so a press leaves focus where it was, and a second Enter on next moves on again. A parent's render no longer moves focus either.
- **Switching view moves focus to the new view.** Picking a month or a year, or opening or closing a view from the caption, focuses the new view's current button: in the day view the day react-day-picker would tab to (usually the selected day), so arrow keys work at once; in the month and year views the shown month or year, or the first enabled one where that is disabled.

Days, Escape and the calendar's markup are unchanged.
