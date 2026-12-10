---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars now work their month and year views from the keyboard as their day view does. Both views are grids (`role="grid"`), but every month and every year was its own Tab stop, 200 in the year view, and the arrow keys did nothing; in the year view Home, End, PageUp and PageDown scrolled the focused year out of sight. Escape in either view closed the whole popover or dialog.

- **One Tab stop per view.** Only one month or year is in the Tab order: the one the arrow keys last moved to in that view, else the month or year shown, else the first enabled one.
- **Arrow keys, Home, End, PageUp and PageDown.** ArrowLeft and ArrowRight move one month or year, across rows (swapped under `dir="rtl"`), and ArrowUp and ArrowDown one row. Home and End go to the start and end of the row, and with Ctrl to the first and last of the view. In the month view PageUp and PageDown go to the previous or next year, as its previous and next buttons do; in the year view they move 12 years. Disabled months and years are skipped.
- **The value's month and year are marked for screen readers.** The gridcell of the picker's value, the date a pick there replaces, has `aria-selected="true"`: the month only while the view shows the value's year. The fill still marks the month and year shown.
- **Escape goes back to the day view** and focuses the caption's month or year toggle that opened the view, leaving the popover or dialog open. A second Escape closes it, as before.

Roles, names, the fill and the day view are unchanged, and a click picks as before.
