---
"@govtechmy/myds-docs": patch
---

The useToast pages (EN/MS) now say that `toasts` holds every toast since that call's `subscribe()`, closed ones included, not only the active ones. Their sample subscribes, so it no longer logs an empty list, and the API heading reads `useToast`, not `useTheme`. The Toast pages say where AutoToast's `id` goes, and that a toaster you compose yourself keeps its closed toasts.
