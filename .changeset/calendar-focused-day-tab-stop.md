---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars now keep the focused day in the Tab order. After a key that moved focus into another month (an arrow key across a month's edge, PageUp, PageDown, a Shift+arrow, or Home or End across a week), or a click on a day after another day had focus, the focused day was left at `tabindex="-1"` while another day, usually the 1st, kept the grid's one Tab stop. From there Tab closed the popover and dropped focus to the page, so the next Tab started at the top of the page; in the mobile dialog the first Tab seemed to do nothing; and Shift+Tab stopped on a second day.

- **The focused day is the grid's only Tab stop**, whichever way focus got there, so Tab goes to "Go to the Previous Month" and Shift+Tab to the caption's year, as they do within a month. The popover stays open.

Focus movement, picks, the calendar's markup and its look are unchanged: only which day has `tabindex="0"` changes. A click on a day of the previous or next month, shown faded, still can't become the Tab stop.
