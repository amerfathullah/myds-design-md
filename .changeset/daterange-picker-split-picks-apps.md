---
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

The docs' DateRangePicker Props table (EN/MS) now lists `excludeDisabled`: `true` keeps disabled days out of the range, so a pick whose range would include a day `disabled` matches keeps the picked day and clears the other end, while picking the day an end already holds keeps the value. Storybook describes it the same way and no longer says it defaults to `true`; it defaults to `false`.
