---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

On small and short windows, toasts, the Navbar and CookieBanner no longer cover each other's controls.

- **Toasts stack above the cookie banner.** Below `lg:` (1024px), while a CookieBanner is shown, the toasts sit above it and follow it as it changes size. Before, on a phone a toast covered the banner's "Customise" and "Save preferences" buttons. With no banner, and from `lg:` up, they're at the window's bottom as before.
- **CookieBanner leaves 100px free above it.** The Masthead and the Navbar, which stack in front of it, no longer cover its title and close button in a short window, such as a phone held sideways. Content that doesn't fit scrolls inside it, as before. In a window under about 250px tall, as at high zoom, the banner can still be 128px tall.
- **A toast's margin widens from 18px to 24px at `md:` (768px)**, as the design guideline says, not at `sm:` (640px).
- **When toasts don't all fit, the newest stays whole** and the oldest are cut off. Before, all of them were squashed to fit. This applies with no banner too.

No props, types or exports change. A `className` that sets the toast viewport's `bottom-*`, or CookieBanner's `max-h-*`, still wins. CookieBanner's also needs a `md:max-h-*`, as before.

`DESIGN.md` and the docs (EN/MS) describe the new layout.
