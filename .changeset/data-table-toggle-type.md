---
"@amerfathullah/myds-react": patch
---

DataTable's nested-row toggle, which `Cell.Expand` renders, is now `type="button"` (#313). It had no `type`, so it was a submit button: inside a `<form>`, expanding or collapsing a row submitted the form, and authors had no way to fix it.

- **Click, Enter and Space.** Activating a toggle, at any nesting level, only expands or collapses its row.
- **Enter in a field.** A toggle is no longer a form's default button. When the table came before the form's own submit button, Enter in a text field submitted the form through the first toggle, so a handler reading the `submitter` saw the toggle, and the first row expanded or collapsed. Enter now submits through the form's own submit button and leaves the rows as they are.

Props and look don't change.
