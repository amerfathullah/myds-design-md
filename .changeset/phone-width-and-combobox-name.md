---
"@amerfathullah/myds-react": patch
---

- **Combobox**: when a `Label` names it through `htmlFor`, or wraps it, its panel and its list now have that name too. They took the value it shows, such as "Choose". They also have the name you give it as `aria-label`. You can drop an `aria-labelledby` you passed only for this.
- **DateRangePicker**: on a screen too narrow for its two triggers side by side, the second now wraps under the first. They made the page scroll sideways on a phone.
- **SummaryListTerm**: a term that wraps now starts each line at its start edge. It centred them, as a browser does in a `<th>`.
