---
"@amerfathullah/myds-react": minor
---

`@amerfathullah/myds-style` is now a peer dependency, so your package manager knows which version of it the components need. Before, nothing linked the two, and upgrading only `@amerfathullah/myds-react` could leave components without the tokens and classes they use. For example, 2.1.0 with style 2.0.1 showed a white band around a focused `primary-fill` button in the dark theme.

**If you upgrade:**

- **With npm, most projects need no change.** npm installs the style package if you don't have it, and moves it to a version that works if your range allows one, as `^2.0.1` does.
- **If your project pins an older style version,** such as exactly `2.0.1`, npm now stops with an `ERESOLVE` error. Upgrade both packages together:

  ```sh
  npm install @amerfathullah/myds-react@latest @amerfathullah/myds-style@latest
  ```
