---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
---

Checkbox's and RadioButton's props types no longer take `children` or `asChild`. Both components always rendered their own indicator, so neither prop ever worked:

- **`children`:** the text never showed and didn't name the control, so a screen reader announced a checkbox or radio with no name.
- **`asChild`:** the control was missing unless it was checked or selected. A checked Checkbox was a `<span>` that couldn't be clicked or tabbed to, and choosing another radio made the one before it disappear. JavaScript callers, which TypeScript doesn't check, now get the normal button.

If TypeScript now rejects your code, remove `asChild`, and move the text into a label:

- `<Label><Checkbox /><span>Auto-delete notifications</span></Label>`
- `<RadioItem><RadioButton value="email" id="email" /><RadioLabel htmlFor="email">Email</RadioLabel></RadioItem>`

The Radio develop pages (EN/MS) now say that RadioButton doesn't take the two props, and how to name it.
