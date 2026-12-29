---
"@amerfathullah/myds-react": patch
---

Select, Combobox and Summary list look as the design guideline draws them.

- **Tick:** the tick on the picked option of a single Select or Combobox is near-black (`txt-black-900`), not blue. In the dark theme it is white with a dark mark.
- **Count badge:** with `multiple`, the badge is a circle, 18, 20 or 24px by size, and widens for a longer count. It was an oval in Select. A Combobox's trigger no longer gets shorter when the first option is picked, and a large `multiple` Select's trigger is 48px tall, as other large triggers are, not 46px.
- **Summary list:** a `SummaryListTerm` is Medium, as the rest of the list is. The browser's own style made it bold. To keep it bold, give it `className="font-bold"`.
