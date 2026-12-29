---
"@amerfathullah/myds-react": major
"@govtechmy/myds-docs": patch
---

`useTheme` and `ThemeSwitch` now throw outside a `ThemeProvider`. In 2.x they fell back to a default that couldn't change the theme, so a missing provider left a switch that responded but did nothing. `ThemeContext` no longer has that default, so `useTheme`'s error reaches you. It begins:

> useTheme must be used within a ThemeProvider or a ThemeContext.Provider.

- **Every `useTheme()` outside a provider throws,** in server rendering too. A `ThemeSwitch` with no provider above it, which rendered in 2.x, now crashes, and so does your own component that calls `useTheme`. Put one `ThemeProvider` above them all.
- **`ThemeContext` is now a `React.Context<ThemeContextType | undefined>`.** Outside a provider, `useContext(ThemeContext)` returns `undefined` in place of the light default, and reading `.theme` straight from it no longer type-checks. Call `useTheme()`, which still returns every field, or check for `undefined` first.
- **Some providers don't count.** A switch inside one of these throws, even though a provider is there:
  - A `ThemeProvider` or `ThemeContext.Provider` from another major of the library, such as 2.x. Bring every copy in the app to the same major.
  - Where `globalThis` is frozen or not extensible, a provider that comes from another CommonJS entry, or from the other of `import` and `require`. There, each CommonJS entry makes its own `ThemeContext`. So under `require`, a `ThemeProvider` from `/hooks` never reaches a `ThemeSwitch` from `/theme-switch`, and every `ThemeSwitch` throws. Load the library through `import` alone.

This replaces what 2.x's notes say: that a toggle with no provider stays on Light, and that `setTheme` outside a provider logs one console warning per page. That warning is gone.

The ThemeSwitch and useTheme develop pages (EN/MS) say so in the callouts that tell you to wrap the app in ThemeProvider. The useTheme page's API table lists `defaultTheme`, and no longer gives `theme` a default.

### Migrating from 2.x

1. Wrap your app in one `ThemeProvider`, at its root, above every `ThemeSwitch` and every component that calls `useTheme`. If it already is, go to step 3. Separate providers don't share the theme, so don't wrap each switch in its own.

   ```tsx
   import { ThemeProvider } from "@amerfathullah/myds-react/hooks";

   <ThemeProvider>
     <App />
   </ThemeProvider>;
   ```

2. If your app already runs another theme library, such as next-themes, feed `ThemeContext.Provider` from it instead, with `theme`, `setTheme` and `defaultTheme`. The docs' ThemeSwitch page has the code, as `ThemeBridge`.
3. Wrap the tests and stories that render a `ThemeSwitch`, or a component that calls `useTheme`, in a `ThemeProvider` too.
4. If you read `useContext(ThemeContext)` yourself, call `useTheme()` instead, or handle `undefined`.
