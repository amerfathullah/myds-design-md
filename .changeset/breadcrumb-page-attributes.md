---
"@amerfathullah/myds-react": patch
---

BreadcrumbPage now honours a `role`, `aria-disabled` or `aria-current` you pass. Before, its props type accepted all three, but the component overwrote them with `role="link"`, `aria-disabled="true"` and `aria-current="page"`, and nothing warned.

- **Your value wins.** A value you pass renders as given, as with the other Breadcrumb parts: `aria-current="location"` renders `aria-current="location"`.
- **`undefined` removes `aria-current`,** the one of the three that BreadcrumbPage still sets by default, as Callout already does with `role`.

**If you upgrade:** if a wrapper of yours forwards `aria-current` to BreadcrumbPage and can forward `undefined`, it now removes that attribute. Leave the prop out instead of passing `undefined`, or pass `aria-current="page"`, to keep it.

The props types don't change.
