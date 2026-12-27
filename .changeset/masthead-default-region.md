---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

The Masthead is now a page region named by its `MastheadTitle`, with no props to pass. It rendered a `<div>` with no role, so in the page frame its title and explainer sat outside every landmark: screen reader users who move by landmark skipped them, and an axe run over a whole page reported them under its `region` rule.

- **The name is the title's own text,** in your page's language. `Masthead` renders `role="region"` with `aria-labelledby` pointing at the title's `id`: yours, or a unique one the title makes.
- **Your props win.** An `aria-label` or `aria-labelledby` on `Masthead` replaces the title as the name. Either one now makes it a region by itself. `role="none"` opts out, and with any role but `region` the title doesn't name it.
- **Without a title or a name of your own,** the Masthead has no role, as before. A title with no children counts as none.
- **On a server-rendered page,** the title names the region once the page has hydrated. To have it in the server's HTML too, pass `role="region"` and `aria-labelledby` to `Masthead`, pointing at an `id` on `MastheadTitle`. If you already do, nothing changes.

**If you upgrade:**

- **Tests that count regions** find one more on a page with a Masthead.
- **`MastheadTitle` always renders an `id` now,** which can change snapshots.
- **If you wrapped the Masthead in a named `<section>`,** you now have two nested regions. Move the label onto `Masthead` and drop the wrapper.
- **Two Mastheads with the same title on one page** fail axe's `landmark-unique`. Give one of them an `aria-label`.

The docs (EN/MS) and the Masthead story describe the default, how to rename it or opt out, and what server-rendered HTML holds. Their main examples no longer pass the props.
