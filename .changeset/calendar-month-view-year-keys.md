---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars now keep the month view in the year the caption shows after a key moves the day view into another year. The day grid's keys (the arrows, PageUp and PageDown, with or without Shift, Home and End) move the month shown, and the caption with it, but the month view kept the year it had before. So after ArrowRight from 31 December 2026 the caption read "January / 2027", while the month view filled no month and its "Jan" picked 31 January 2026 and jumped back to 2026. In DateRangePicker's To calendar the month shown could even be disabled, and the month view's previous and next stepped from the old year, past `minYear` and `maxYear` or short of them.

The month view now always works in the year of the month shown, however that month changed: it fills the month shown, a month pick stores and opens a day in that year, and previous and next step a year from it and stop at `minYear` and `maxYear` by it. Props, types and markup are unchanged.
