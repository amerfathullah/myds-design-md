---
"@govtechmy/myds-docs": patch
---

The docs site's own Masthead, on the home, community, icon and not-found pages, is now a page region named by its translated title, in the HTML the server sends too. It passes `role="region"` to `Masthead` and points `aria-labelledby` at its `MastheadTitle`'s `id`. The develop docs' Masthead page (EN/MS) shows the pattern, with "Portal Rasmi Kerajaan Malaysia" on the Malay page, and says to always name the region, because browsers don't expose a region with no name as a landmark. Masthead's props list `role`, `aria-labelledby` and `aria-label`, and MastheadTitle's list `id`.
