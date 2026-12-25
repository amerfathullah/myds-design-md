---
"@amerfathullah/myds-react": patch
---

AutoToast no longer keeps every toast it has shown, and an `id` you pass it names one element:

- **Closed toasts are dropped.** AutoToast removes a toast from its list once it has closed and its exit animation is over. Before, each closed toast stayed mounted, showing nothing, until AutoToast itself unmounted.
- **`id` goes on the list that holds the toasts,** which is there before the first toast. Before, every toast got the same `id`, and React logged a duplicate-key error.
- **useToast's `subscribe` and `unsubscribe` are the same functions in every render,** so `unsubscribe` works from any of them. Before, only the one from the render that subscribed did.

useToast's `toasts` still holds every toast since `subscribe()`, closed ones included, so a toaster you compose yourself keeps them all.

**If you upgrade:** if your code or styles find a toast by the `id` you pass AutoToast, they now find the list. Its toasts are the list's `<li>` children.
