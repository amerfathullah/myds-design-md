---
"@amerfathullah/myds-react": major
"@govtechmy/myds-docs": patch
---

`CookieBanner` no longer takes `modal`, and `RadioHintText` no longer takes `htmlFor` or `form`. 2.x deprecated all three, and none did anything. Both components look and behave as before.

The CookieBanner and Radio develop pages (EN/MS) no longer list them.

### Migrating from 2.x

Delete the props. TypeScript reports each one that's left:

```diff
- <CookieBanner modal={false} defaultOpen>
+ <CookieBanner defaultOpen>

- <RadioHintText htmlFor="email">We will email you.</RadioHintText>
+ <RadioHintText>We will email you.</RadioHintText>
```

Without TypeScript, search for them. One that's left now reaches the page's HTML as an attribute, and React logs a warning for `modal={true}` or `modal={false}`.
