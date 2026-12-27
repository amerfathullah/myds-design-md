---
"@amerfathullah/myds-react": patch
---

`@amerfathullah/myds-react/data-table` now loads through `require` in Jest's default setup, and on Node before 20.19 and 22.12 (#435). Since 2.0.0 it failed there with "Must use import to load ES Module" or `ERR_REQUIRE_ESM`, because TanStack Table 9 ships ES modules only. The CommonJS build now includes TanStack Table, so you can remove a Jest `transformIgnorePatterns` or `--experimental-vm-modules` you added for it.

- **If you load the library through `import`**, as Next.js and Vite do by default, nothing changes.
- **If you load it through `require`**, that one file grows from 78 KB to 202 KB, and TanStack Table's updates reach it with this package's releases. If your app also uses `@tanstack/react-table` itself, the two are separate copies.
- A TypeScript project that compiles to CommonJS with `module: node16` and `skipLibCheck: false` still gets two `TS1479` errors from the data table's types. They no longer mean that it can't load. Set `skipLibCheck: true`, or use `module: nodenext` with TypeScript 5.9 or later.

`THIRD-PARTY-LICENSES.md` in the package has the licences of the code it includes.
