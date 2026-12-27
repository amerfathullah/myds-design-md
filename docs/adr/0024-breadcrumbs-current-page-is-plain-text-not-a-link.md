# Breadcrumb's current page is plain text, not a link

BreadcrumbPage came from upstream as a `<span>` with `role="link"`, `aria-disabled="true"` and `aria-current="page"`, the markup shadcn/ui also uses. Browsers expose that as a link that is disabled: every trail offered screen-reader users a link nobody can follow (#458). The design guideline calls the current page "typically not clickable". The WAI-ARIA APG Breadcrumb pattern puts `aria-current="page"` on a real link, and allows a current page that isn't a link. It doesn't describe a disabled one. So BreadcrumbPage renders a `<span>` with `aria-current="page"` and no `role` or `aria-disabled`. The default stays before `{...props}`, as ADR-0010 sets for Callout's `role`, so an `aria-current` the author passes replaces it.

In Chromium 159's accessibility tree, the old markup is a disabled link and the new one is plain text. Tab skips both.

**Not verified:** what NVDA, JAWS, VoiceOver and TalkBack announce for either, whether each announces `aria-current` on plain text, and how Firefox and WebKit expose it. The maintainer chose to go ahead without that testing. If it shows that the current page isn't announced as current, reopen this decision.

## Considered Options

- **Keep the disabled link**: rejected. It tells users that a link is there and unavailable, when there was never anything to open. Matching shadcn/ui isn't a reason to keep it.
- **A real link, as in the APG's example**: rejected as the default. It adds a Tab stop to every trail that only reloads the page, BreadcrumbPage would need an `href` from every author, and the guideline says the current page is typically not clickable. An author who wants one uses `<BreadcrumbLink href="…" aria-current="page">`, which has the parent links' colour.

## Consequences

- ARIA prohibits `aria-label` and `aria-labelledby` on an element with no role. An author names an icon-only current page with visually hidden text beside the icon, not `aria-label`. The docs (EN, MS) say so. Callout kept a role for this reason (ADR-0010), because it's a container that authors label. A current page's name is its own text.
- Tests and CSS that find the current page by `role="link"` or `aria-disabled` must change. `[aria-current="page"]` finds it before and after.
- An author gets the old semantics back with `role="link" aria-disabled="true"`.
- It ships as a minor release of `@amerfathullah/myds-react`, as Callout's role change did. The look and the props and ref types don't change.
