---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

The CookieBanner now shows where keyboard focus is when it opens from a control in the page. Opened with the keyboard, for example with Enter on a "Cookie settings" button, it moves focus to its section, as ADR-0009 asks, but the section drew no focus indicator, and the control that was pressed lost focus. So nothing on screen showed where focus had gone until the next Tab.

- **Opened with the keyboard, the section now draws a 3px inset `fr-primary` ring** while it holds focus, inset as on the toast viewport. It goes once focus moves on, for example with Tab to the close cross.
- **Opened with a click, or open on the page's load, it shows no ring,** as before: the ring is on `:focus-visible` only.
- **Forced colours are unchanged:** the section draws no outline at rest and a 2px outline while it holds focus. In normal colours it still draws no browser outline.

`full.css` in `@amerfathullah/myds-style` carries the new classes.
