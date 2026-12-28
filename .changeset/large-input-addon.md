---
"@amerfathullah/myds-react": patch
---

A large `InputAddon` sets its text in `body-lg` (18/26), the size of the large Input it joins, where it was `body-md` (16/24). Small and medium addons already matched their field. To keep the smaller text, pass `text-body-md` in the addon's `className`.

DESIGN.md has been checked as a whole against `@amerfathullah/myds-react` 2.2.1 and `@amerfathullah/myds-style` 2.2.0. It now gives an invalid field's border as `bg-danger-600` everywhere, says that `bg-black-900` and `bg-black-950` are both `white` in dark, and lists every use of the two smallest radii.
