---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars now give Tab and screen readers their header in the order the screen shows it: the month toggle, the year toggle, previous, then next, then the grid (#301). The header draws the month and year at its left and previous and next at its right, but react-day-picker rendered previous and next first, so Tab ran right, jumped back left, then down, and screen readers met the navigation landmark and its buttons before the month and year they change. Calendar now sets react-day-picker's `navLayout="after"`, which renders them after the caption. Nothing moves on screen.

When no day of the month shown is enabled, so the grid has no day to take focus at open, focus at open now lands on the month toggle, no longer on "Go to the Previous Month". Props, types, names, roles and classes are unchanged.
