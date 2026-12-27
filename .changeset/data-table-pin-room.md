---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

DataTable's pinned columns no longer hide the rest of the table on a narrow screen (#381). On a phone, columns pinned on both sides could cover every column between them, at any scroll position, and a pinned column's widen button could be out of the mouse's reach.

- **When the pinned columns leave the others less than 100px**, the right-pinned ones now scroll with the table, and then, if that isn't enough, the left-pinned ones too. They pin again when there's room. Nothing changes in a table with more room, or in one that doesn't scroll sideways.
- **A focused control stays in view**: if its column lets go, the table scrolls sideways to it.

Props and types don't change. The docs (EN/MS) describe this under Pinned Columns.
