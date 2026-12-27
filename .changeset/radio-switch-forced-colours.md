---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

Radio, Switch and DataTable's radio column now show under forced colours, as in Windows High Contrast. Their marks were all backgrounds, which forced colours paint as Canvas: a checked radio and a selected row's radio drew nothing, and a Switch drew nothing whether on or off. Borders now draw them, which forced colours paint in the text colour:

- **Radio and DataTable's radio column.** Checked, a ring and a dot.
- **Switch.** Off, an outlined track with a filled thumb on the left. On, a filled track with a Canvas thumb on the right.
- **Disabled controls** are drawn in GrayText. A disabled checked radio stays faded to 30%.

This changes nothing in normal colours, where these borders are transparent. The border that a Switch that's off shows there is a separate change in this release.

**If you style RadioButton or ToggleThumb through `className`:**

- **A width class on RadioButton, such as `w-8`, no longer resizes its dot.** The dot is 6.4px at small and 8px at medium and large, two-fifths of the radio's own size.
- **ToggleThumb's track now has a border.** A border colour, such as `border-danger-600`, recolours the outline an enabled switch has while it's off, and nothing while it's on, so use a `bg-*` class to recolour the track. `border-0` takes away that outline, and the one that forced colours paint while it's off.
- **A checked RadioButton now keeps its border, transparent.** `border-0` takes away the ring that forced colours paint, checked or not.

`full.css` in `@amerfathullah/myds-style` gains `before:border-[5px]`, `before:border-[7px]`, `before:border-[9px]`, `before:border-transparent`, `before:left-[4px]`, `before:top-[4px]`, `border-4`, `border-[3.2px]`, `checked:before:border-[3px]`, `data-[state=checked]:before:border-0`, `data-[state=checked]:border-8`, `data-[state=checked]:border-10`, `data-[state=checked]:border-12`, `data-[state=checked]:border-transparent`, `has-[:checked]:border-transparent`, `has-[:disabled]:text-[color:GrayText]`, `peer-disabled:text-[color:GrayText]` and `size-[6.4px]`, and loses `before:left-[5px]`, `before:top-[5px]`, `has-[:checked]:border-none` and `w-2/5`.
