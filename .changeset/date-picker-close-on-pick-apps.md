---
"@govtechmy/myds-docs": patch
---

The design guideline's Date Picker page (EN/MS) now says that picking a day closes the calendar and returns focus to the button that opened it, which then shows the date, as the pickers now do (#299). Picking a month or a year, the month and year headers, and previous and next keep the calendar open, and in a date range the From and To calendars each close on their own pick.
