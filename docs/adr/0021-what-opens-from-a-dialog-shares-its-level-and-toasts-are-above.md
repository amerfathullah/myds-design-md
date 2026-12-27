# What opens from a dialog shares its level, and toasts are above

The library's layers came from upstream with fixed levels: `z-50` for a Select's list, a Dropdown's menu, a Popover and a Tooltip, `z-[99]` for toasts, and `z-[900]` and `z-[1000]` for a dialog's overlay and the dialog. All of them render at the end of `<body>`, so the levels alone decided what covers what. A list opened from inside a dialog opened behind it, where nobody could see it or press it (#573). A toast shown while a dialog was open sat under the overlay, so a press on its close button closed the dialog, with what the user had typed, and left the toast (#571).

So DialogBody tells what's inside it that it's in a dialog, through a React context, which crosses portals. There, those layers take the dialog's own level, `z-[1000]`. Between elements of one level the later one in the page paints on top, and each layer is added to the page as it opens. So a list covers the dialog it opened from, a dialog opened from a popover covers that popover, and so on at any depth. Outside a dialog they stay at `z-50`. Toasts are at `z-[1100]`, above everything. Radix already leaves a press on a toast out of a dialog's press outside, so a toast on top closes on its own.

## Considered Options

- **Raise the lists, menus, popovers and tooltips above the dialog everywhere**: rejected. A Popover that opens a Dialog would cover that Dialog. Seen in Chromium.
- **One level for all of them, dialogs included**, and let the page's order decide: rejected. An app's own layers between `z-50` and `z-[900]`, such as a sticky header, would show through an open dialog.
- **Render them inside the dialog's element**: rejected. The dialog scrolls when it's taller than the screen (#567), so it would cut them off.
- **Toasts at the dialog's level**: rejected. ToastViewport is in the page before any dialog opens, so every dialog would cover it.
- **Move focus to the toasts with F8 from inside a dialog**: not done. A modal dialog keeps focus, as the WAI-ARIA dialog pattern asks. Escape closes the newest toast first, then the dialog, as before.

## Consequences

- On a short screen a toast covers the lower part of a dialog, its buttons included, until it closes. Before, the dialog covered the toast there, and the user might not see it at all. The docs say to show an error about a dialog's own fields inside the dialog.
- An author's `z-*` on any of these still wins, in Select and Dropdown too, where which class won used to depend on the stylesheet's order.
- A dialog an app builds itself, without DialogBody, doesn't set the context, so what opens from it stays at `z-50`.
- An author who raises DialogBody with their own `z-*` has to raise what opens from it too.
- Tooltip now reads a context of the library's, so its module begins with "use client". Without it, a Server Component that imports Tooltip fails to render.
