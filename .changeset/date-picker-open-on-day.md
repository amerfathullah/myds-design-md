---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars now open with focus on a day, not on "Go to the Previous Month" (#291). Focus was four Tabs from the grid, and screen readers heard a button, not a date. In DateRangePicker's To calendar, the grid's Tab stop was the From date, four arrows from the To date.

- **Focus goes to the value's day:** DatePicker's date, the From calendar's start date or the To calendar's end date, or today in an empty picker. It does so in the popover and the mobile dialog, whether Enter, Space or a click opened it. That day is the grid's only Tab stop, so Tab goes on to "Go to the Previous Month" and Shift+Tab to the caption's year.
- **The key that opens the calendar doesn't pick the day.** The next Enter or Space does, as on any day; in the To calendar that keeps the range (#292).
- **When the value's day is disabled**, focus goes to the first selected day shown, else today, else the first enabled day. With no day enabled in the month, it goes to "Go to the Previous Month", as before.

Escape still closes the calendar and returns focus to its trigger. Props, names, markup and the calendars' look are unchanged, apart from where the focus ring shows when the calendar opens.
