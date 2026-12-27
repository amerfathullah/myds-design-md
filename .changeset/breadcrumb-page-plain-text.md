---
"@amerfathullah/myds-react": minor
"@govtechmy/myds-docs": patch
---

BreadcrumbPage now renders the current page as plain text with `aria-current="page"`, instead of a disabled link. It rendered `role="link" aria-disabled="true"`, so browsers exposed a link to screen readers that nobody could follow. The WAI-ARIA breadcrumb pattern allows a current page that isn't a link, and the design guideline calls it "typically not clickable".

- **Still marked as the current page.** `aria-current="page"` stays, and an `aria-current` you pass still replaces it.
- **Nothing else changes.** The element, its classes and its `title` are the same, Tab skips it as before, and the props and ref types don't change.

**If you upgrade:**

- **Tests or CSS that find the current page** by `role="link"` or `aria-disabled` must change. Select `[aria-current="page"]` instead.
- **An `aria-label` or `aria-labelledby` on BreadcrumbPage** is no longer valid, because ARIA doesn't allow naming plain text. To name an icon-only current page, put visually hidden text beside the icon, such as `<span className="sr-only">Your Page</span>`.
- **To keep the disabled link,** pass `role="link" aria-disabled="true"`.
- **For a real link,** use `<BreadcrumbLink href="…" aria-current="page">`.

The docs (EN/MS) say how the current page is exposed, how to make it a link, and how to name an icon-only one.
