---
"@amerfathullah/myds-react": patch
---

Icons that only repeat what a control's name says are now hidden from screen readers (`aria-hidden="true"`). Before, each was an image with no name. Nothing looks different, and every control keeps its name. This covers:

- Calendar's previous and next chevrons, in DatePicker and DateRangePicker too
- Checkbox's tick and dash
- the icons of DataTable's clear-selection button and `Cell.Expand`
- DatePicker's calendar icon, or the `icon` you pass
- MastheadTrigger's chevron, and the Masthead's flag, which the title beside it explains
- NavbarAction's hamburger and cross
- PaginationPrevious's and PaginationNext's chevrons
- SearchBarSearchButton's magnifier
- TableTooltip's question mark
- ThemeSwitch's icon, or the icon elements you pass in `themes`

**If you upgrade:** update tests that look for an image inside one of these components. An icon you render yourself anywhere else doesn't change.
