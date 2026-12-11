---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's month and year views now read `disabled` the same way the day grid does (#293). Before, a month or year pick could store a day the day grid disables. In DateRangePicker that could put `from` after `to`: on 20 May–10 Jun, the To calendar's "May" gave 20 May to 10 May. The views also disabled months and years that still had enabled days, such as February, March, August and November with weekends disabled.

- **A month or year is enabled when it has a day the day grid enables,** and disabled when it has none. Weekends, `Date`, `Date[]` and function matchers no longer block whole months or years, and a range or interval that covers a whole month or year now disables it.
- **A pick never stores a disabled day.** It still stores the value's day of the month in the picked month, as before. If the day grid disables that day, the pick stores the nearest day it enables in that month, the earlier one on a tie. For a year whose month has no enabled day, it stores the nearest enabled day in that year. So To's "May" on 20 May–10 Jun gives 20–20 May, and DatePicker's "May" with `{ before: new Date() }` on 10 Jun gives today.
- **A view pick stores the same Date as a day pick of that day.** Each day is the Date the day grid itself has for it.

Picks the views already got right store the same Dates as before. The props and their types don't change.

**If you upgrade:**

- Where a month's day grid starts on a day whose clocks skip midnight, every day in that grid is at 01:00, and a month or year pick there now stores 01:00, as a day pick does, where it used to store 00:00 (e.g. October 2023 in America/Asuncion, or April 2026 in Asia/Beirut). Compare picked dates by calendar day, not by instant.
- A function matcher that disables whole years is now called for every day of those years each time the year view renders. For rules like "before today", prefer `{ before }` and `{ after }` objects, which the views skip without checking each day, or narrow `minYear` and `maxYear`.
