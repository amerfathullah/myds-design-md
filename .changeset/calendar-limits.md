---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

DatePicker and DateRangePicker no longer let anyone pick a day outside `minYear` and `maxYear`. Before, the arrow keys, PageUp, PageDown, Home and End walked past them, and a click could pick the few days past them that the first and last months show.

- **Days outside the limits are disabled,** and look like any other disabled day. Your own `disabled` still applies.
- **The calendar opens on the nearest month inside the limits** when today, or the value, is outside them. With `maxYear={2008}` and no value, it opens on December 2008 instead of today.
- **A value outside the limits stays as it is,** and the trigger still shows it.

No props or types change.

**If you upgrade:** the default limits, 1900 to 2099, count too. If people need to pick a date outside them, set `minYear` or `maxYear`.

The docs (EN/MS) say so.
