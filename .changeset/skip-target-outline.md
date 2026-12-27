---
"@amerfathullah/myds-style": patch
---

Following a skip link no longer draws an outline around the whole page (#424). A skip link moves focus to the page's `<main tabindex="-1">`, and the browser drew its own focus outline around all of it until the next Tab. The stylesheet now hides that outline, on the Tailwind import and in `full.css`.

Only a focused `<main tabindex="-1">` changes. Controls, table cells and other elements keep their focus styles, and an outline utility you put on the `<main>` wins.
