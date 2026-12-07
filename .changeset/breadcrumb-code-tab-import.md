---
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

The develop Breadcrumb page's first Code tab (EN/MS) now imports the Breadcrumb parts from `@amerfathullah/myds-react/breadcrumb`, as the page's Import block does. It imported them from `@amerfathullah/myds-react/callout`, which exports only the Callout parts, so the copied snippet didn't build. The rest of the snippet is unchanged.

The Breadcrumb and AnnounceBar stories' Usage blocks in Storybook import only names their entries export. The Breadcrumb block no longer imports `BreadcrumbEllipsis`, which the library doesn't have, and the AnnounceBar block no longer imports `AnnounceBarProps`, which its entry doesn't export. Neither block used the name.
