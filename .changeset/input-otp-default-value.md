---
"@amerfathullah/myds-react": patch
---

InputOTP's `defaultValue` no longer logs a React error, and a number shows (#331). In development, React logged that an input had "both value and defaultValue props" for any `defaultValue`, though the author had passed only one. `defaultValue={1234}` type-checked but left the field empty. Now the field starts with `1234`.

Typing, `onChange`, `onComplete`, the value a form sends and a field controlled by `value` work as before. The prop types don't change.
