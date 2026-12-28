---
"@amerfathullah/myds-style": patch
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
---

The library now takes the sizes, corners, colours and motion that the design guideline gives, where the two differed. Upgrade both packages together.

**The change you're most likely to see: a page's text is now Inter.** Inter is the default font of the Tailwind import and of `full.css`, where a page with no font class used the system's own. If your page has `font-body` on its root, nothing changes. If you set `--font-sans` in your own `@theme`, or a font on `<html>` or `<body>`, yours still wins. To keep the system font, add `@theme { --font-sans: ui-sans-serif, system-ui, sans-serif; }`. Headings still need `font-heading` for Poppins.

**Sizes and corners**

- **Small buttons have 6px corners,** where they had 8px. That includes the buttons that other components draw, such as a calendar's days, the date pickers' triggers, a dialog's close button and the SkipLink. Medium and large keep 8px. To keep 8px, pass `rounded-md`.
- **`ButtonIcon` in a large Button is 24px,** where it was 20px. A large icon-only button is 4px larger with it.
- **Tag's `default` mode has 6px corners,** where it had 8px.
- **AlertDialog stops at 400px wide,** where it stopped at 512px. To keep 512px, pass `className="sm:max-w-lg"` to AlertDialogContent. A long title now wraps clear of the close button, where it ran under it.
- **A toast is 300 to 600px wide,** by its text, from 768px up, where it was always 336px. Below that it still spans the window.
- **Search results scroll past 400px.** SearchBarResultsList does this itself, so you can drop `max-h-[400px] overflow-y-scroll` from its `className`. Pass another `max-h-*` to change the limit.

**Text**

- **`text-body-xl` is 20/28,** where it was 20/30. SummaryListHeader follows it.
- **Text off the type scale is now on it:** a small Radio's hint, a tooltip and a table's headers are 12/18 (were 12/16), a large DateField, TimeField and Radio label 18/26 (were 18/28), InputOTP's digits 36/44 (were 36/40) and an accordion's trigger 16/24 (was 16/16), which makes each closed item 8px taller.

**Colour**

- **The overlay behind a Dialog, an AlertDialog and the Navbar's mobile menu is black at 50%,** where it was `gray-700` at 60%.
- **A sorted column's header stays underlined** in DataTable, in every column of a multi-column sort. It was underlined only while hovered.

**Motion**

- **A toast slides up into place and back down, over 400ms, with `ease-easeoutback`.** It took 150ms, came from the top below 640px, and left to the right. One that's swiped away still goes to the right.
- **The slide animations take 200ms,** where they took 300ms: `animate-slide-*`, `animate-accordion-slide-*` and `animate-collapsible-slide-*`, and so the Accordion, its chevron and the Masthead.

DESIGN.md drops these from its Known Gaps. The two line heights that stay off the scale, a two-line agency name in the Navbar and a table's cells, are now marked as deliberate.
