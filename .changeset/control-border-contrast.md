---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

An unchecked Checkbox and Radio, and a Switch that's off, can now be seen in both themes. An empty box or circle was only an outline at 1.27:1 against the page in light and 1.19:1 in dark, and an off Switch only a track as faint.

- **They now have a 1px `gray-500` border,** 5.28:1 against the page in light and 3.36:1 in dark. It is `bg-black-500`, and `bg-black-700` while hovered. A DataTable's row checkboxes and radios, and the checkboxes in a `multiple` Select's options, have it too. The Switch's track and thumb keep their colours.
- **Everything else looks the same as before:** checked, indeterminate and disabled controls, focus rings, forced colours and sizes.
- **To recolour the border,** pass Checkbox, RadioButton or ToggleThumb a border colour through `className`, such as `border-danger-600 hover:border-danger-700`. It applies while the control is enabled and unchecked. If your `className` already sets a border colour, note that a disabled Checkbox or RadioButton now keeps its faint border instead, and that without a `hover:` colour the hovered border is now `bg-black-700`, not `otl-gray-300`.
- **This departs from the design guideline,** whose Checkbox, Radio and Switch images draw a fainter outline and track. DESIGN.md records it as a Divergence, and the guideline's Radio and Switch pages (EN/MS) describe the hovered border. Input, TextArea and the other fields keep their border.

`full.css` in `@amerfathullah/myds-style` gains `border-bg-black-500`, `hover:border-bg-black-700`, `disabled:border-otl-gray-200`, `disabled:hover:border-otl-gray-300`, `disabled:data-[state=unchecked]:border-otl-gray-200`, `disabled:data-[state=unchecked]:hover:border-otl-gray-300`, `has-[:disabled:not(:checked)]:border-otl-gray-200`, `has-[:disabled:not(:checked)]:hover:border-otl-gray-300`, `peer-disabled:border-transparent` and `peer-disabled:hover:border-transparent`, and loses nothing.
