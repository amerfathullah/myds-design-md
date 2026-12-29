---
"@amerfathullah/myds-react": minor
---

`SearchBarInput` takes a `shortcut`, such as `shortcut="/"`: pressing that key anywhere on the page focuses the input, as the guideline's search bar does. It does nothing while the person types in a field, holds Ctrl, Alt or ⌘, or has a dialog open. It's off by default, because WCAG 2.1.4 requires a way to turn a single-key shortcut off. The docs have the code for that.
