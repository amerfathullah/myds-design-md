---
"@amerfathullah/myds-react": patch
---

DatePicker's and DateRangePicker's calendars no longer expose an empty "Navigation bar" landmark in their year view. The year view has no previous or next button, but react-day-picker still rendered its `<nav>` there, named "Navigation bar" (or "Bar navigasi" under `locale="ms"`) and holding nothing. Screen-reader users who move by landmarks found it and landed on nothing; in the mobile dialog it was the only landmark while the year view was open.

- **The year view renders no `<nav>`.** The calendar sets react-day-picker's `hideNavigation` while the year view is open.
- **The day and month views are unchanged.** Their navigation landmark keeps its name and its previous and next buttons, and comes back as soon as the year view closes.

Nothing changes visually, since the empty `<nav>` was 0×0, and focus, the Tab order, server markup and the pickers' props are unchanged. If your tests look for the calendar's `<nav>` while the year view is open, expect none there.
