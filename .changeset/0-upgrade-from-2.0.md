---
"@amerfathullah/myds-react": minor
"@amerfathullah/myds-style": minor
---

**Upgrading from 2.0.x: start here.** This entry sums up what in 2.1.0 is most likely to need a change in your code. The entries below have the details, many with an "If you upgrade" list of their own.

**Upgrade both packages together.** `@amerfathullah/myds-react` 2.1.0 needs `@amerfathullah/myds-style` 2.1.0 or newer. Its components use classes and a colour token, `fr-gap`, that older versions don't have, so with one of those a focused `primary-fill` button can show a white band in the dark theme. Your package manager doesn't warn about this.

```sh
npm install @amerfathullah/myds-react@^2.1.0 @amerfathullah/myds-style@^2.1.0
```

**Code TypeScript may now reject.** No export was removed.

- `children` and `asChild` on Checkbox and RadioButton. Neither ever worked. Put the text in a label.
- `asChild` on SearchBarInput. Remove it.
- An `aria-label` or `aria-labelledby` on DataTable that isn't a string.

**Tests and CSS that select by role or name.**

- AlertDialog is now `role="alertdialog"`, Callout is `role="note"`, and CookieBanner is a region instead of a dialog.
- BreadcrumbPage is plain text. Select it by `[aria-current="page"]`, not as a link.
- A switch is now its `<input type="checkbox" role="switch">`, so read `checked`, not `aria-checked`.
- The Navbar's menu button is named "Menu" by default, whether the menu is open or closed, and the Masthead's trigger is named by its own text.
- Status icons and the icons inside controls are hidden from screen readers, so tests no longer find them as images.

**Behaviour to check.**

- **Switch names.** A switch has no default name any more. Name each one with a `<Label htmlFor>` or an `aria-label`.
- **Announcements.** A Callout is no longer announced when it appears, unless you pass `role="alert"`. Only error toasts interrupt the screen reader.
- **Handlers that now run twice.** Remove your own call if your `onClick` on a Pagination part calls `onPageChange`, or if your `onClick` on CalloutClose dismisses the callout.
- **Select.** A `value` or `open` that you never update now stays as it is. Use `defaultValue` or `defaultOpen` for a starting value.
- **Dialogs.** `onDismiss` now also runs on Escape.
- **Toasts.** A `duration` you set on ToastProvider now takes effect.

**What looks different.**

- Focus rings are darker in the light theme and lighter in the dark one, and buttons and other controls you don't type into show them on keyboard focus only. Your own `fr-*` utilities take the new colours too. To override a component's ring, use `focus-visible:`, not `focus:`.
- The Tailwind import now sets smooth scrolling and a 65px `scroll-padding-top` on `html`, as `full.css` did. Without the MYDS Navbar, set `html { scroll-padding-top: 0 }`.
- From 768px up, CookieBanner sits in the bottom-left corner of the window.
