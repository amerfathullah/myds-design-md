---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

A SearchBar's highlighted result, the one the arrow keys move to and Enter chooses, can now be seen in both themes. It had only a `bg-washed` fill, which is 1.055:1 against the results panel in dark and 1.10:1 in light. Focus stays in the input, so sighted keyboard users couldn't see which result Enter would pick.

- **The highlighted result now draws a 3px inset `fr-primary` ring** on its `bg-washed` fill. In both themes the ring contrasts at least 3:1 with the fill and with the panel, as WCAG's SC 1.4.11 asks of a focus indicator.
- **It shows wherever cmdk highlights a result,** so a result the pointer moves onto draws the ring too. Resting results don't change.
- **This departs from the design guideline,** whose SearchBar page gives the highlighted result only `bg-washed`. DESIGN.md records it as a Divergence.

A `className` you pass `SearchBarResultsItem` keeps the ring, as it kept the fill.

`full.css` in `@amerfathullah/myds-style` carries the new classes.
