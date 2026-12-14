---
"@amerfathullah/myds-react": patch
---

TooltipTrigger's button is now `type="button"` (#306). It had no `type`, so it was a submit button: inside a `<form>`, activating a tooltip trigger submitted the form. That covered the triggers MYDS renders itself, TableTooltip's question-mark icon and the one DataTable puts in a column header with `meta.tooltip`, which authors had no way to fix.

- **Click, Enter and Space.** Clicking a tooltip trigger, or pressing Enter or Space on it, no longer submits a form around it. A keyboard user can focus a trigger to read its tooltip without submitting the form.
- **Enter in a field.** A tooltip trigger is no longer a form's default button. When a DataTable with `meta.tooltip`, a TableTooltip or a bare TooltipTrigger came before the form's own submit button, Enter in a text field submitted the form through the trigger, so a handler reading the `submitter` saw the trigger. Enter now submits through the form's own submit button.
- **Your `type` wins.** A `type` you pass to TooltipTrigger or TableTooltip still replaces the default. With `asChild`, TooltipTrigger sets no `type`: the child keeps its own.
- **Workaround.** A `type="button"` you passed to TooltipTrigger as a workaround can stay but is no longer needed.

Props and look don't change.
