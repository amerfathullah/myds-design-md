---
"@amerfathullah/myds-style": patch
---

The Fumadocs theme, `@amerfathullah/myds-style/fumadocs.css`, now sets `--color-fd-ring` to the same primitives as the library's `fr-primary` focus ring: `primary-700` in light and `primary-300` in dark, where it was `primary-300` in light and `primary-700` in dark. Fumadocs UI 16 removes the outline and draws this 2px ring as the only focus cue on its buttons, such as each heading's copy-link button, the sidebar collapse buttons, the search trigger, the language select and a code block's copy button. Before, it was under the 3:1 that WCAG's SC 1.4.11 (Non-text Contrast) asks of a focus indicator:

| Theme | Page and sidebar (`fd-background`) | Collapsed sidebar panel (`fd-muted`) |
| ----- | ---------------------------------- | ------------------------------------ |
| Light | 2.00:1 → 6.70:1 on `white`         | 1.91:1 → 6.42:1 on `gray-50`         |
| Dark  | 2.64:1 → 8.87:1 on `gray-900`      | 2.22:1 → 7.46:1 on `gray-800`        |

The ring in a docs site is now the same colour as the library's own focus ring. No other `--color-fd-*` colour changes, and docs apps that import `fumadocs.css` get the fix without changes of their own.
