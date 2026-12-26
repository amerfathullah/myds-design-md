---
"@govtechmy/myds-docs": patch
---

The SearchBar page's controlled example works the same in its preview and its Code tabs, and is safe to copy (EN/MS).

- **Clicks land.** The Code tabs closed the results whenever the input lost focus, so a click on a result, or on Clear on wide screens, did nothing. The results now stay open while focus is anywhere in the bar.
- **Escape closes the results,** keeps the query and puts focus in the input. Changing the query opens them again.
- **"No results found" reaches screen readers,** through a status region that's on the page from the start.
- **The hint** sits before the search button, and shows only while the field is empty and focus isn't in the bar.

The page also says which results lists SearchBarInput's `aria-expanded`, `aria-controls` and keys support.

If you copied the example, copy it again.
