---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

The calendar in DatePicker and DateRangePicker now shows its marks under forced colours, as in Windows High Contrast. Every mark was a fill or a text colour, which forced colours replace, and every day, month and year drew the same box, so the picked day looked like any other. Under forced colours:

- **The picked day and a range's start and end** are boxed. A range's middle days have a line above and below.
- **Today** is underlined, picked or not.
- **The month and year views** box the filled month or year, and underline the one that's open in the caption.
- **Every other day, month and year** no longer has a box, except while hovered.

Normal colours look the same as before.

`full.css` in `@amerfathullah/myds-style` gains `forced-colors:[td:not(.selected)>&]:not-hover:border-[Canvas]`, `forced-colors:[.in-range_&]:not-hover:border-x-[Canvas]`, `forced-colors:[.in-range_&]:rounded-none`, `forced-colors:data-[selected=false]:not-hover:border-[Canvas]`, `forced-colors:[.today_&]:underline`, `forced-colors:[.today_&]:decoration-2`, `forced-colors:[.today_&]:underline-offset-4`, `forced-colors:underline`, `forced-colors:decoration-2` and `forced-colors:underline-offset-4`, and loses none.
