---
"@govtechmy/myds-docs": patch
---

The develop Tooltip pages (EN/MS) show code whose names are all imported, and give the right delay. The controlled and content placement Code tabs now import `QuestionCircleIcon` from `@amerfathullah/myds-react/icon`, as the opening one does. The Props table gives `delayDuration`'s default as `200`, in milliseconds, which is what MYDS's `Tooltip` sets; it gave Radix's own default. The TooltipTrigger section links to Radix's Trigger reference instead of its Content one.

The English page names `defaultOpen` correctly. The Malay page's `container` description names `TooltipContent`, not a part that doesn't exist, and its "Penempatan Tooltip" section now sits under "Contoh-contoh", as on the English page. Misspellings and an English "and" in the Malay text are corrected too.
