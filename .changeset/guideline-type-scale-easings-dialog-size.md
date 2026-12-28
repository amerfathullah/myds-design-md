---
"@amerfathullah/myds-style": minor
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
---

The rest of the design guideline's type scale and its easings have tokens, and a Dialog can be wide enough for a form.

- **Type sizes:** `text-heading-3xs` (16/24, for `<h5>`), `text-heading-4xs` (14/20, for `<h6>`), `text-body-2xs` (10/12), `text-body-2xl` (24/32), `text-body-3xl` (30/38), `text-body-4xl` (36/44), `text-body-5xl` (48/60) and `text-body-6xl` (60/72). `full.css` has them all.
- **Easings:** `ease-easeout`, cubic-bezier(0, 0, 0.58, 1), and `ease-easeoutback`, cubic-bezier(0.4, 1.4, 0.2, 1). Tailwind's `ease-linear` is already the guideline's `linear`.
- **`size` on DialogBody:** `large` takes a dialog up to 800px, for a form. `default` stops at 512px, as before.

`clx` from `@amerfathullah/myds-react/utils` knows the new classes, so the later of two sizes or easings wins.
