---
"@amerfathullah/myds-react": patch
---

RadioItem no longer puts its `disabled` prop on its `<div>` as a `disabled` attribute, which a `<div>` doesn't take (#352). `disabled` still disables the item's RadioButton and dims its RadioLabel and RadioHintText. Without `disabled`, or with `disabled={false}`, the markup is the same as before.

If your CSS matches a disabled item with `[disabled]`, match its radio instead, e.g. `:has([role="radio"]:disabled)`.
