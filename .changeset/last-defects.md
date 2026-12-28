---
"@amerfathullah/myds-style": minor
"@govtechmy/myds-docs": patch
---

The preset now has a class for every colour token its themes define, and `font-mono` names only fonts that can load.

- **`bg-black-600` and `bg-black-950` have classes,** such as `bg-bg-black-600` and `border-bg-black-950`. The design guideline lists both tokens and both themes already defined them, but the preset generated nothing for them. `bg-black-600` is `gray-600` in light and `gray-400` in dark; `bg-black-950` is `gray-950` in light and `white` in dark. No component uses them.
- **`font-mono` no longer names Roboto Mono,** which neither `full.css` nor the Tailwind import ever loaded. Text in it, and in `<code>`, `<pre>` and the like, which take the same font, is now in the system's own monospace font everywhere. It changes only where the reader has Roboto Mono installed or your page loads it. If yours does, set `--font-mono` in your own `@theme` to keep it.

Five outline tokens that were commented out in `light.css` and `dark.css`, such as `otl-gray-600-20`, are gone. They never had an effect.

DESIGN.md no longer lists any Defects. It now records two places where the library's colours differ from the guideline's, `txt-danger` and `txt-black-disabled` in light, and the docs (EN/MS) say how to name a Spinner.
