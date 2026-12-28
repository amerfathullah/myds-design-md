---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

Some components now get the style their code names. Each named a class that nothing generates, so it had no effect. One colour token also takes its own scale.

- **Dialog and AlertDialog have a shadow,** `shadow-card`, as the design guideline's images show. They asked for `shadow-lg`, which the preset doesn't generate. To remove it, pass `shadow-none` in DialogBody's or AlertDialogContent's `className`.
- **A string `logoTitle` in FooterLogo is in Poppins,** through `font-heading`, as the Navbar's agency name is. It asked for `font-poppins`, so it rendered in Inter. If you copied `font-poppins` from the docs' Footer example for a title of your own, change it to `font-heading`.
- **Medium and large SearchBars set their own text size,** `body-md` (16/24), where they took the size of the text around them. Nothing changes where that was already 16/24.
- **InputOTP's caret blinks,** every 1.25s, and stays still when the user prefers reduced motion. It needs this version of `@amerfathullah/myds-style`; with an older one it stays still, as before.
- **The Switch's focus ring shows at once,** where it faded in over 200ms. The track's colours still fade.
- **`otl-warning-300` is a warning colour:** `warning-300` in light and `warning-700` in dark, where it was `danger-300` and `danger-700`. No component uses it. If you do, your outline turns from red to yellow; use `otl-danger-300` to keep it red.

AnnounceBarDescription no longer names `min-height-[28px]`, which isn't a Tailwind class. It looks the same.

DESIGN.md no longer lists these as Defects, and the docs (EN/MS) use the classes that exist.

`full.css` in `@amerfathullah/myds-style` gains `animate-caret-blink` and loses `duration-1000`.
