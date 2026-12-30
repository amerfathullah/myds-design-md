# MYDS boilerplate for Next.js

A Next.js app built with the Malaysian Government Design System (MYDS), for you to turn into your own service. It has a landing page, a login page and a dashboard inside the MYDS page frame, in English and Malay and in light and dark, a not-found page, and tests that check them.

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

Open <http://localhost:3000>. It takes you to `/en` or `/ms`, whichever your browser prefers. The login page is at `/en/login`, and the dashboard at `/en/dashboard`.

To run it as visitors will get it:

```sh
npm run build
npm start
```

The build downloads the Inter and Poppins fonts from Google Fonts and serves them from your own site.

## Change it

| To change                        | Edit                                   |
| -------------------------------- | -------------------------------------- |
| The words on the site            | `src/dictionaries/`                    |
| The fallback language            | `src/site-settings.ts`                 |
| The service's and agency's names | `site` in `src/dictionaries/`          |
| The landing page                 | `src/app/[lang]/page.tsx`              |
| The login page                   | `src/app/[lang]/login/`                |
| Signing in and out               | `src/auth.ts`                          |
| The dashboard                    | `src/app/[lang]/dashboard/`            |
| The dashboard's data             | `src/data/applications.ts`             |
| The not-found page               | `src/components/not-found-message.tsx` |
| What surrounds every page        | `src/components/page-frame.tsx`        |
| The fonts                        | `src/app/site-document.tsx`            |
| The logo, which is placeholder   | `public/logo.svg`                      |

## Languages

The first part of an address is its language, and the only thing that decides what a page shows. An address without one, such as `/foo`, redirects to the same address in the language the visitor's browser prefers, or in the fallback language if the site has none they ask for. `src/proxy.ts` does this. It doesn't redirect addresses with a dot in their last part, such as `/logo.svg`, because those are files in `public`.

The words are in one dictionary per language, `src/dictionaries/en.ts` and `ms.ts`. Add a text to both. If one is missing from the Malay dictionary, the build fails.

## The landing page

The landing page describes a made-up service, "Sample Permits". `src/app/[lang]/page.tsx` lists its sections, and each is a component of its own with its own part of `home` in the dictionaries:

| Section                        | Component                                 | Text              |
| ------------------------------ | ----------------------------------------- | ----------------- |
| The hero, with the main action | `src/components/landing-hero.tsx`         | `home.hero`       |
| What a citizen can do there    | `src/components/landing-highlights.tsx`   | `home.highlights` |
| How it works                   | `src/components/landing-how-it-works.tsx` | `home.howItWorks` |

To remove or reorder a section, remove or move its line. The hero holds the page's `<h1>`, so a page without it needs another. The Navbar and Footer link to "How it works", so if you remove that, remove its link in `src/components/page-frame.tsx` too. The tests fail while a link there leads nowhere.

## The not-found page

An address that has no page gets status 404 and `src/app/global-not-found.tsx`, in the language of the address, or in the fallback language if it names none, as with `/foo.bar`. The page is complete in the HTML, so it shows before its scripts load.

Next.js answers these addresses without the root layout. So the layout and the not-found page share `src/app/site-document.tsx`, which holds the fonts, styles, theme and page frame. Put anything else that belongs around every page there, not in the layout.

Two limits to know about:

- `global-not-found.tsx` is an experimental feature of Next.js, turned on by `globalNotFound` in `next.config.ts`. Run the tests after you upgrade Next.js: they fail if the page stops arriving complete.
- A page that calls `notFound()` itself, such as for a record that doesn't exist, gets `src/app/[lang]/not-found.tsx` instead. Next.js sends that one empty and draws it in the browser, so it stays blank, and white, until its scripts load.

## Themes

The button in the Navbar switches between light and dark, and the browser remembers the choice. Someone who has never chosen gets light.

`src/components/theme-script.tsx` applies the choice before the browser paints the page, so that a dark page never flashes light. `src/components/theme-provider.tsx` holds the theme for the MYDS components. Keep one of each, in `src/app/site-document.tsx`, and give both the same options if you set any.

Colour your pages with MYDS's semantic tokens, such as `bg-bg-white` and `text-txt-black-900`, which change with the theme.

## Signing in

**The login page checks no password. It lets everyone through.** It only looks at whether the fields are filled in and the email is well formed, then goes to the dashboard. It sets no session, and doesn't store or log what was typed.

`signIn` in `src/auth.ts` is the one place to change. It runs on the server. Call your agency's identity provider where its comment says, and start a session. End that session in `signOut`, in the same file, which the dashboard's "Sign out" button calls. Neither closes the dashboard, which is the next section's subject.

The form works before the page's scripts load, and without them. Keep two things so that it stays that way:

- Give `signIn` itself to `useActionState`, not `signIn.bind(…)`. Bound while the form renders, it hangs the server when a browser posts the form without scripts. Send anything more it needs in a hidden field, as the language is.
- Return errors by name, such as `missing`, and add their text to both dictionaries. Never return the password.

## The dashboard's data

The dashboard shows made-up applications, and **anyone can open it**. Add authentication before it shows real ones. Then remove the notice at the top of the page, in `src/app/[lang]/dashboard/page.tsx`.

`getApplications` in `src/data/applications.ts` is the one place its data comes from. It runs on the server, takes a status and a page number, and returns that page's applications, how many match, and the totals by status. Replace what it does with a call to your own API, return the same shape, and delete `sample-applications.ts`. No component has to change.

To change the statuses themselves, edit the list in the same file. The build then fails until each one has its name in both dictionaries and its colour in `src/components/application-list.tsx`.

The address holds the filter and the page, such as `/en/dashboard?status=new&page=2`, so that a view can be reloaded and shared. An address that asks for a status or a page that doesn't exist shows a first page instead.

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
- it scores 100 for accessibility in Lighthouse, on its mobile setting, in light and in dark
- its frame and text are in the HTML, before any script runs
- once dark is chosen, it is dark from the first paint
- its Navbar and Footer link only to pages and sections that exist
- the page frame is there, and the first Tab reaches a skip link that goes to the content
- it fits screens 320px and 375px wide, and the mobile menu works there
- it logs no errors in the browser's console

`tests/landing.spec.ts` checks the landing page's sections, and the way from there through login to the dashboard. Change it when you change the sections. If you remove "How it works", `tests/languages.spec.ts` and `tests/dashboard.spec.ts` need changing too, as they follow its link and expect it in the Navbar. `tests/languages.spec.ts` checks the redirects, the language control and the way back from the not-found page. `tests/themes.spec.ts` checks the theme switch, and that the choice lasts. `tests/login.spec.ts` checks the login page's errors, signing in and out, and that the form works with JavaScript off. It expects any email and password to get in, so change it when you replace the sign-in. `tests/dashboard.spec.ts` checks the dashboard's totals, filter and pages. It expects the sample applications, so change it when you replace them.

When you add a page, add it to `tests/pages.ts` too. The tests read the words they look for from the dictionary, so changing a text there doesn't break them.

`npm run lint` checks the code with oxlint.
