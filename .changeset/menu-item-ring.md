---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

A highlighted SelectItem or DropdownItem, the one the arrow keys or the pointer move to, can now be seen in both themes. It was set apart only by a fill and a darker text colour, all under 3:1: a SelectItem's or `default` DropdownItem's `bg-washed-active` fill is 1.13:1 against the `bg-dialog` panel in dark and 1.10:1 in light, and a `danger` DropdownItem's `bg-danger-50` 1.04:1 and 1.09:1, with its `txt-danger` text unchanged.

- **The highlighted item now draws a 3px inset ring** on its fill: `fr-primary` on every SelectItem, single or `multiple`, selected or not, at every size, and on a `default` DropdownItem; `fr-danger` on a `danger` DropdownItem. In both themes the ring contrasts at least 5.9:1 with the item's fill and with the panel, above the 3:1 WCAG's SC 1.4.11 asks of a focus indicator. It's inset, so the list's scroll box doesn't clip it.
- **It shows wherever Radix highlights an item,** so an item the pointer moves onto draws the ring too. Resting and disabled items don't change.
- **Forced colours are unchanged:** the ring doesn't render there, and the highlighted item still draws its 2px outline.
- **This departs from the design guideline,** whose "Menu list state" images and Dropdown page show only a fill. DESIGN.md records it as a Divergence, beside SearchBar's highlighted result, which takes the same ring.

A `className` you pass SelectItem or DropdownItem keeps the ring, as it kept the fill.

`full.css` in `@amerfathullah/myds-style` carries the new classes.
