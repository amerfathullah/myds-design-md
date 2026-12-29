---
"@amerfathullah/myds-react": minor
"@amerfathullah/myds-style": minor
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

Add `ProgressBar` (`@amerfathullah/myds-react/progress-bar`), which shows how far along a task is.

```tsx
<p id="upload">Uploading documents</p>
<ProgressBar value={60} aria-labelledby="upload" />
```

- **Amount:** `value` is out of `max`, which is 100 by default. Without a `value`, or with `null`, a segment slides along the bar, for a task whose amount isn't known yet.
- **Look:** `variant` is `primary` (default), `success`, `warning` or `danger`, and `size` is `small` (4px) or `medium` (default, 8px).
- **Name:** it draws the bar alone and has no default name. Name it with `aria-labelledby` or `aria-label`.
- **Motion:** the fill moves to a new value over 400ms. Under `prefers-reduced-motion` it jumps, and the segment stays still.

`@amerfathullah/myds-style` adds the `animate-progress` animation that the segment uses. The docs have a design page and a develop page for the component (EN/MS).
