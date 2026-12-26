---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

Remove classes that never did anything. Nothing looks different.

- **Focus classes on elements that can't take focus:** the Calendar's day cells, DateField's and TimeField's frames, and the wrapper around DataTable's selection radio. `full.css` loses its three rules for the day cells: `focus:*:bg-primary-600`, `focus:*:text-white` and `focus:*:bg-bg-primary-200`.
- **A stray `space` class** on TabsTrigger, and a second copy of Button's focus ring on the Calendar's month and year buttons.
