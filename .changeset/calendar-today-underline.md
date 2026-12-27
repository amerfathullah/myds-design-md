---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

The calendar in DatePicker and DateRangePicker now marks today whether or not it's picked. Today was set apart only by its text colour, 2.02:1 from the other days' in light and 1.97:1 in dark, and it lost that once it was picked or inside a range.

- **Today's number now has a 2px underline,** in its own colour. On an enabled day of the month shown, it contrasts at least 4.9:1 with what's behind it in both themes. It's the underline that forced colours draw, now in normal colours too. An unpicked today keeps its `txt-primary` text.
- **A disabled today now looks disabled.** It kept its full `txt-primary` text, as if it could be picked. It's now `txt-black-disabled`, as other disabled days are, and so is its underline.
- **Everything else looks the same as before:** other days, the month and year views, focus rings, forced colours and sizes.

The design guideline's Date picker page (EN/MS) describes the underline.

`full.css` in `@amerfathullah/myds-style` gains `[.today_&]:underline`, `[.today_&]:decoration-2`, `[.today_&]:underline-offset-4` and `[.today:not(.selected)_&]:not-disabled:not-aria-disabled:text-txt-primary`, and loses `[.today:not(.selected)_&]:text-txt-primary`.
