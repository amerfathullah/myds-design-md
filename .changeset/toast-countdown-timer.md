---
"@amerfathullah/myds-react": patch
---

A toast's countdown bar now follows the timer that closes the toast:

- **It pauses when the timer does:** while the pointer or the focus is on any of the toasts, and while the window isn't focused. Before, it paused only under the pointer, so on a toast that stayed open it could run out and jump back to full.
- **It stays empty once it runs out,** instead of showing full while the toast leaves.
- **A toast with `duration={Infinity}` has no bar.** Before, it counted down 5 seconds on a toast that never closed.
- **An `onPause` or `onResume` you pass ToastRoot or AutoToast** runs as well as the library's own, instead of replacing it.
- **`ToastProvider`'s `duration` works.** It applies to each ToastRoot without one of its own. Before, it was ignored unless the toast's own was `0`.

**If you upgrade:** if you already set a `duration` on ToastProvider, your toasts now stay open for that long, not 5 seconds. Remove it to keep 5 seconds.
