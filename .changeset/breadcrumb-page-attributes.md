---
"@amerfathullah/myds-react": patch
---

BreadcrumbPage now honours a `role`, `aria-disabled` or `aria-current` you pass. Before, its props type accepted all three, but the component overwrote them with `role="link"`, `aria-disabled="true"` and `aria-current="page"`, and nothing warned. So a current page could not be made plain text, as the WAI-ARIA breadcrumb pattern allows, without copying BreadcrumbPage's classes.

- **The default markup is unchanged.** With none of the three passed, BreadcrumbPage still renders `role="link" aria-disabled="true" aria-current="page"`.
- **Your value wins.** A value you pass replaces the built-in one, as with the other Breadcrumb parts: `aria-current="location"` renders `aria-current="location"`.
- **`undefined` removes the attribute.** `role={undefined} aria-disabled={undefined}` renders the current page as plain text with `aria-current="page"`. A wrapper that forwards `undefined` for any of the three now drops it, as Callout already does with `role`.

**If you upgrade:** if a wrapper of yours forwards `role`, `aria-disabled` or `aria-current` to BreadcrumbPage and can forward `undefined`, it now removes that attribute. Leave the prop out instead of passing `undefined`, or pass the built-in value, such as `aria-current="page"`, to keep it.

The props types don't change.
