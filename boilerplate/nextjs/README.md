# MYDS boilerplate for Next.js

A Next.js app built with the Malaysian Government Design System (MYDS), for you to turn into your own service. It has one page inside the MYDS page frame, in English and Malay, a not-found page, and tests that check them.

It uses Next.js 16 with the App Router, React 19, Tailwind 4 and TypeScript.

> **For official government services only.** Every page carries the Masthead, which shows the Malaysia flag and says "Official Malaysian Government Website". Don't publish it for any other site.

## Create a project

You need Node.js 22.19 or later.

```sh
npx create-next-app@latest my-service --example https://github.com/amerfathullah/myds-design-md/tree/main/boilerplate/nextjs
cd my-service
```

It needs no environment variables, accounts or database.

## Run it

```sh
npm run dev
```

Open <http://localhost:3000>. It takes you to `/en` or `/ms`, whichever your browser prefers.

To run it as visitors will get it:

```sh
npm run build
npm start
```

The build downloads the Inter and Poppins fonts from Google Fonts and serves them from your own site.

## Change it

| To change                      | Edit                            |
| ------------------------------ | ------------------------------- |
| The words on the site          | `src/dictionaries/`             |
| The fallback language          | `src/site-settings.ts`          |
| The page                       | `src/app/[lang]/page.tsx`       |
| The not-found page             | `src/app/[lang]/not-found.tsx`  |
| What surrounds every page      | `src/components/page-frame.tsx` |
| The logo, which is placeholder | `public/logo.svg`               |

## Languages

The first part of an address is its language, and the only thing that decides what a page shows. An address without one, such as `/foo`, redirects to the same address in the language the visitor's browser prefers, or in the fallback language if the site has none they ask for. `src/proxy.ts` does this. It leaves out addresses with a dot in their last part, such as `/logo.svg`, because those are files in `public`.

The words are in one dictionary per language, `src/dictionaries/en.ts` and `ms.ts`. Add a text to both. If one is missing from the Malay dictionary, the build fails.

## Test it

Install the browser the tests use, once:

```sh
npx playwright install chromium
```

Then:

```sh
npm test
```

It builds the site, serves it on port 3100, and checks each page listed in `tests/pages.ts` in Chromium:

- it returns the right status, and its language, title and description match its address
- it scores 100 for accessibility in Lighthouse, on its mobile setting
- the page frame is there, and the first Tab reaches a skip link that goes to the content
- it fits screens 320px and 375px wide, and the mobile menu works there
- it logs no errors in the browser's console

`tests/languages.spec.ts` checks the redirects, the language control and the way back from the not-found page.

When you add a page, add it to `tests/pages.ts` too. The tests read the words they look for from the dictionary, so changing a text there doesn't break them.

`npm run lint` checks the code with oxlint.
