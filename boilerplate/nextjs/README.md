# MYDS boilerplate for Next.js

A Next.js app built with the Malaysian Government Design System (MYDS), for you to turn into your own service. It has a landing page, registration and login pages, an application form in steps, and a dashboard with a page for each application, inside the MYDS page frame, in English and Malay and in light and dark, a not-found page, and tests that check them. Its [components pages](#the-components-pages) show every MYDS component, for your team to copy from.

It uses Next.js 16 with the App Router, React 19, Tailwind 4 and TypeScript.

> **For official government services only.** Every page carries the Masthead, which shows the Malaysia flag and says "Official Malaysian Government Website". The flag and the Jata Negara are national marks, which only a service run by a Malaysian government agency may show. Don't publish this for any other site. [National marks](https://github.com/amerfathullah/myds-design-md/blob/main/apps/docs/content/docs/design/%28foundation%29/national-marks.mdx) says who may show them, and where.

## Create a project

You need Node.js 22.19 or later.

```sh
npx create-next-app@latest my-service --example https://github.com/amerfathullah/myds-design-md/tree/main/boilerplate/nextjs
cd my-service
```

Or copy it out of a clone of its repository:

```sh
git clone --depth 1 https://github.com/amerfathullah/myds-design-md.git
cp -r myds-design-md/boilerplate/nextjs my-service
cd my-service
git init
npm install
```

You can then delete the `myds-design-md` folder.

Either way, it needs no environment variables, accounts or database.

## Run it

```sh
npm run dev
```

Open <http://localhost:3000>. It takes you to `/en` or `/ms`, whichever your browser prefers. The registration page is at `/en/register`, the login page at `/en/login`, the application form at `/en/apply`, and the dashboard at `/en/dashboard`. Follow a reference there to open that application's page. Every MYDS component is at `/en/components`.

To run it as visitors will get it:

```sh
npm run build
npm start
```

The build downloads the Inter and Poppins fonts from Google Fonts and serves them from your own site.

## How it's organised

| Folder              | What it holds                                                |
| ------------------- | ------------------------------------------------------------ |
| `src/app/`          | The document around every page, and the not-found page       |
| `src/app/[lang]/`   | The pages. A folder's name is its address after the language |
| `src/components/`   | The page frame, and the parts of the pages                   |
| `src/dictionaries/` | Every word on the site, one file per language                |
| `src/data/`         | The dashboard's data                                         |
| `public/`           | Files served as they are, such as the logo                   |
| `tests/`            | The tests                                                    |

Pages run on the server, and a component that needs the browser starts with `"use client"`. If a MYDS component fails to build in a page, it needs the browser too: give it a small file of its own, like `src/components/button.tsx`, and import it from there.

Where to change what's there:

| To change                        | Edit                                    |
| -------------------------------- | --------------------------------------- |
| The words on the site            | `src/dictionaries/`                     |
| The fallback language            | `src/site-settings.ts`                  |
| The service's and agency's names | `site` in `src/dictionaries/`           |
| The landing page                 | `src/app/[lang]/page.tsx`               |
| The login page                   | `src/app/[lang]/login/`                 |
| The registration page            | `src/app/[lang]/register/`              |
| Registering, signing in and out  | `src/auth.ts`                           |
| The terms of use                 | `terms` in `src/dictionaries/`          |
| The application form             | `src/components/apply/`                 |
| Its questions and their checks   | `src/application-form.ts`               |
| Where an application goes        | `src/send-application.ts`               |
| The dashboard                    | `src/app/[lang]/dashboard/`             |
| An application's page            | `src/app/[lang]/dashboard/[reference]/` |
| Withdrawing an application       | `src/withdraw-application.ts`           |
| The components pages             | `src/app/[lang]/components/`            |
| The dashboard's data             | `src/data/applications.ts`              |
| The not-found page               | `src/components/not-found-message.tsx`  |
| What surrounds every page        | `src/components/page-frame.tsx`         |
| The fonts                        | `src/app/site-document.tsx`             |
| The logo, which is placeholder   | `public/logo.svg`                       |
| The icon in the browser's tab    | `siteIcon` in `src/site-settings.ts`    |

## The components pages

`/en/components` lists every component in the MYDS library, in eight groups. Each group's page shows its components with their main variants and states, in both languages, and links to each one's guide, which has its props and code samples. To use one, find it in `src/app/[lang]/components/examples/` and copy its code. The components around every page, such as the Navbar, aren't shown twice. That group's page says where their code is.

They're for your team, so search engines are asked to leave them out, but anyone who has the address can open them. **Delete them before you launch:**

1. Delete `src/app/[lang]/components/`, which has all of their code and text, and `tests/components.spec.ts`.
2. In `src/components/page-frame.tsx`, take the link out of the Footer's `links`, so that it reads `links={links}`, and remove the import of `getComponentsText`.
3. In `tests/pages.ts`, remove the lines under "The components pages" and the two imports they use.

Until then, `tests/components.spec.ts` fails when an upgrade of `@amerfathullah/myds-react` brings a component they don't show. Add it to `groups.ts` in that folder, and an example of it to its group's file in `examples/`.

## Languages

The first part of an address is its language, and the only thing that decides what a page shows. An address without one, such as `/foo`, redirects to the same address in the language the visitor's browser prefers, or in the fallback language if the site has none they ask for. `src/proxy.ts` does this. It doesn't redirect addresses with a dot in their last part, such as `/logo.svg`, because those are files in `public`. The exception is `/favicon.ico`, which some browsers and tools ask for by themselves: it redirects to the site's icon, `siteIcon` in `src/site-settings.ts`.

### Add text

The words are in one dictionary per language, `src/dictionaries/en.ts` and `ms.ts`. Add a text to both, under the same key. The English dictionary sets the shape: if the Malay one lacks a key, or has one that English doesn't, the build fails.

A page gets the dictionary of its address with `getDictionary(lang)`. Pass the text on to the components that show it, rather than writing it in them. That includes names only a screen reader announces, such as an `aria-label`.

## Add a page

This adds a page about the service, at `/en/about` and `/ms/about`.

1. Add its text to `src/dictionaries/en.ts`:

   ```ts
   about: {
     title: "About this service",
     description: "Who runs this service, and who it is for.",
   },
   ```

   And to `src/dictionaries/ms.ts`:

   ```ts
   about: {
     title: "Tentang perkhidmatan ini",
     description: "Siapa yang mengendalikan perkhidmatan ini, dan untuk siapa.",
   },
   ```

2. Create `src/app/[lang]/about/page.tsx`:

   ```tsx
   import type { Metadata } from "next";
   import { getDictionary } from "@/dictionaries";

   export async function generateMetadata({
     params,
   }: PageProps<"/[lang]/about">): Promise<Metadata> {
     const { site, about } = getDictionary((await params).lang);
     return {
       title: `${about.title} | ${site.name}`,
       description: about.description,
     };
   }

   export default async function AboutPage({
     params,
   }: PageProps<"/[lang]/about">) {
     const { about } = getDictionary((await params).lang);

     return (
       <div className="page-container flex flex-col gap-6 py-16">
         <h1 className="text-heading-md text-txt-black-900 font-semibold">
           {about.title}
         </h1>
         <p className="text-body-lg max-w-article">{about.description}</p>
       </div>
     );
   }
   ```

   `npm run dev` and `npm run build` write the type of `PageProps`, so an editor may not know the new address until you run one of them.

3. To link to it from the Navbar and Footer, open `src/components/page-frame.tsx`. Add `about` to the names it takes from `getDictionary(lang)`, and this to `links`:

   ```tsx
   { href: `${homeHref}/about`, label: about.title },
   ```

   The dashboard's Navbar has a list of its own, `dashboardLinks`.

4. Have the tests check it: add this to the list in `tests/pages.ts`, beside `/login`:

   ```ts
   { address: "/about", status: 200, content: text.about },
   ```

   If you did step 3, `tests/dashboard.spec.ts` needs the link too. Add this to its list of the Navbar's links, after `text.login.title`:

   ```ts
   text.about.title,
   ```

The page frame, the theme and the language control come with it. Give each page one `<h1>`, but no `<main>`, as the page frame has that.

## The landing page

The landing page describes a made-up service, "Sample Permits". `src/app/[lang]/page.tsx` lists its sections, and each is a component of its own with its own part of `home` in the dictionaries:

| Section                        | Component                                 | Text              |
| ------------------------------ | ----------------------------------------- | ----------------- |
| The hero, with the main action | `src/components/landing-hero.tsx`         | `home.hero`       |
| What a citizen can do there    | `src/components/landing-highlights.tsx`   | `home.highlights` |
| How it works                   | `src/components/landing-how-it-works.tsx` | `home.howItWorks` |

To remove or reorder a section, remove or move its line. The hero holds the page's `<h1>`, so a page without it needs another. The Navbar and Footer link to "How it works", so if you remove that, remove its link in `src/components/page-frame.tsx` too. The tests fail while a link there leads nowhere.

To link to another section from the Navbar or Footer, make its heading a `SectionHeading` with an `id`, as in `landing-how-it-works.tsx`, and add the link to `links` in `page-frame.tsx`. Elsewhere, link to it with `SectionLink`. Both are in `src/components/section-link.tsx`. They move keyboard focus to the heading, which Next.js's own link doesn't.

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

`signIn` in `src/auth.ts` is the one place to change. It runs on the server. Call your agency's identity provider where its comment says, and start a session. End that session in `signOut`, in the same file, which the dashboard's "Sign out" button calls. **Neither closes the dashboard: it stays open to anyone who has its address** until `getApplications` checks the session too, as the next section says.

The form works before the page's scripts load, and without them. Keep two things so that it stays that way:

- Give `signIn` itself to `useActionState`, not `signIn.bind(…)`. Bound while the form renders, it hangs the server when a browser posts the form without scripts. Send anything more it needs in a hidden field, as the language is.
- Return errors by name, such as `missing`, and add their text to both dictionaries. Never return the password.

## Registering

**The registration page creates no account and sends no code. It takes any 6 digits.** It only looks at whether the fields are filled in and well formed, then asks for the code, then goes to the login page. It doesn't store or log what was typed, and the code's screen says that it's a sample.

`register` in `src/auth.ts` is the one place to change. It runs on the server and answers both screens. Its comments say where to create the account, where to send the code and where to check it. Once a code is sent, remove the notice from `CodeScreen` in `src/components/register-form.tsx`, and its text, `register.code.notice`, from both dictionaries.

It asks for a name, an email address and a password, and nothing more. Ask only for what the account needs, and leave the rest, such as an identity card number, to the form that needs it.

The terms at `/en/terms` say only what to write there. Unlike the login page, this form needs JavaScript, because MYDS's Checkbox does.

If your agency's identity provider has a registration page of its own, delete `src/app/[lang]/register/`, `register-form.tsx`, `register` in `src/auth.ts` and `tests/register.spec.ts`, and link to theirs from the login page.

## The application form

`/en/apply` asks for a permit in three steps, shows the answers, and sends them. **It sends and saves nothing yet**: everyone gets the reference number `SAMPLE-0000`, and the last page says so.

| To change                             | Edit                                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------------------- |
| Where an application goes             | `sendApplication` in `src/send-application.ts`, where its comment says                  |
| The questions, and what's a valid one | `src/application-form.ts`, then its fields in `src/components/apply/apply-steps.tsx`    |
| The words                             | `apply` in both dictionaries                                                            |
| The sample notice on the last page    | `src/components/apply/sent.tsx`. Remove it, and `apply.sent.notice`, once you save them |

The browser checks each step with `getErrors`, and `sendApplication` checks all of them again on the server, as anyone can send anything to it. Before you save a file, look at what's in it too, as only its name and size are checked.

Know these limits before you build on it:

- **The answers stay in the browser's memory until the end.** Reloading or leaving the page loses them, and so does switching the language, which the page says at the top. If your form takes more than a few minutes, save drafts on your server.
- **It needs JavaScript**, unlike the login page.
- **Anyone can open it and send it.** If people must sign in first, check the session in `src/app/[lang]/apply/page.tsx` and in `sendApplication`.
- **The file can be 4 MB at most.** `largestPlan` in `src/application-form.ts` sets that, and `bodySizeLimit` in `next.config.ts` limits everything the form sends. Vercel takes no more than 4.5 MB. For larger files, have the browser upload them straight to your storage.

It doesn't ask for an identity card number, and tells people not to write one in the notes. Add a question for one only if your service can't decide without it.

## The dashboard's data

The dashboard shows made-up applications, and **anyone can open it until you add authentication**. Do that before it shows real ones: check the session in `getApplications`, and send anyone without one to the login page. `redirect("/login")` does that, in the language their browser prefers. Then remove the notice at the top of the page, in `src/app/[lang]/dashboard/page.tsx`, its text, `notice`, in both dictionaries, and the test that looks for it, in `tests/dashboard.spec.ts`. The build fails while the test is there without the text.

`getApplications` in `src/data/applications.ts` is the one place its data comes from. It runs on the server, takes a status and a page number, and returns that page's applications, how many match, and the totals by status. Replace what it does with a call to your own API, return the same shape, and delete `sample-applications.ts`. No component has to change.

To change the statuses themselves, edit the list in the same file. The build then fails until each one has its name in both dictionaries and its colour in `src/components/application-list.tsx`.

The address holds the filter and the page, such as `/en/dashboard?status=new&page=2`, so that a view can be reloaded and shared. An address that asks for a status or a page that doesn't exist shows a first page instead.

### An application's page

`getApplication`, in the same file, returns one application by its reference, or nothing if there is none, which shows the not-found page. As shipped, it makes up the details. **Check there too that whoever asks may see that application.** A reference is easy to guess, so knowing it isn't enough.

What's left to do is worked out from the status, in `src/app/[lang]/dashboard/[reference]/page.tsx`. Replace those tasks with your own.

**"Withdraw application" withdraws nothing yet.** It asks first, then says that it's a sample. `withdrawApplication` in `src/withdraw-application.ts` is the one place to change. Once it works, change what the message says: `application.withdraw.done` in both dictionaries.

To show a message in the corner from another page, call `toast` from MYDS's `useToast`, as `src/components/withdraw-button.tsx` does. The page frame has the one place that shows them, `src/components/site-toasts.tsx`.

## Analytics and cookies

The boilerplate sets no cookies that need consent, so it asks for no consent. The CookieBanner on the [components pages](#the-components-pages) is only an example, and sets none. If you add analytics that do, ask for consent with MYDS's CookieBanner, and load the analytics only once it's given.

Put the banner first in the page frame, in `src/components/page-frame.tsx`, before `<SkipLink>`. Being first is how people who use a keyboard or a screen reader reach it when the page loads. It needs the browser, so make it a component of its own that starts with `"use client"`, and give it its text from the dictionaries, the close button's `closeLabel` included. [Cookies Banner](https://github.com/amerfathullah/myds-design-md/blob/main/apps/docs/content/docs/develop/%28components%29/cookies-banner.mdx) has its parts and an example.

While the banner is shown, the first Tab reaches it and not the skip link. Tests that start by pressing Tab must close the banner first.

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
- its Navbar marks the link to the page itself, if it has one, and no other, in the mobile menu too
- the page frame is there, and the first Tab reaches a skip link that goes to the content
- it fits screens 320px and 375px wide, and the mobile menu works there
- it logs no errors in the browser's console

The other files check one part of the site each:

| File                        | What it checks                                                                                       | Change it when you                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `tests/landing.spec.ts`     | The landing page's sections, the links to "How it works", and the way through login to the dashboard | Change the sections                                           |
| `tests/languages.spec.ts`   | The redirects, the language control, and the way back from the not-found page                        | Remove "How it works", or change the fallback language        |
| `tests/navbar.spec.ts`      | That the Navbar's mark moves with the page, and stands out in light and dark                         | Replace the sign-in, remove a Navbar link, or change the mark |
| `tests/icon.spec.ts`        | That `/favicon.ico` leads to the icon the page names                                                 |                                                               |
| `tests/themes.spec.ts`      | The theme switch, and that the choice lasts                                                          |                                                               |
| `tests/login.spec.ts`       | The login page's errors, signing in and out, and that the form works with JavaScript off             | Replace the sign-in                                           |
| `tests/register.spec.ts`    | The registration page's errors, its two screens, and the link to the terms                           | Replace the registration                                      |
| `tests/apply.spec.ts`       | The application form's errors, on the server too, its steps, the file, and that it fits a phone      | Change the questions, or send applications somewhere          |
| `tests/dashboard.spec.ts`   | The dashboard's totals, filter and pages, with the sample applications, and its Navbar               | Replace the data or the sign-in, or change the Navbar's links |
| `tests/components.spec.ts`  | That the components pages show every component in the library                                        | Upgrade the library, or delete those pages                    |
| `tests/application.spec.ts` | An application's page, its tasks, and withdrawing it, with the sample applications                   | Replace the data, or what's on the page                       |

The tests read the words they look for from the dictionary, so changing a text there doesn't break them.

`npm run lint` checks the code with oxlint.

### Once sign-in is real

As shipped, the tests get in with any email and password, and open the dashboard without signing in. Once your sign-in checks who gets in, and the dashboard is closed:

- Give the tests an account of their own, not a real person's. `fillIn` in `tests/login-form.ts` types its email and password.
- Have the tests that open the dashboard sign in first: those in `tests/dashboard.spec.ts` and `tests/application.spec.ts`, those in `tests/navbar.spec.ts` that start there, and those for signing out in `tests/login.spec.ts`.
- Take `/dashboard` and `/dashboard/SAMPLE-0028` out of `tests/pages.ts`. Their checks don't sign in, so they would get the login page, and **some would pass without having seen the dashboard**. Check its accessibility yourself instead: sign in, then run Lighthouse from Chrome's developer tools, in light and in dark. Turn off its "Clear storage" setting, or it forgets the theme you chose.

### What the tests can't check

**A Lighthouse score of 100 doesn't mean that a page is accessible.** It covers only what a tool can check. Before launch, and after any large change, go through every page yourself, in both languages:

- with a keyboard alone: you can reach and use everything, in an order that makes sense, and always see where you are, in light and in dark
- with a screen reader, such as NVDA, VoiceOver or TalkBack: the headings, names, errors and changes it announces make sense without seeing the page

### Remove the tests

If your team tests another way:

```sh
npm uninstall @playwright/test lighthouse
npm pkg delete scripts.test
rm -r tests playwright.config.ts
```

Nothing in `src` uses them.

## Deploy it

Go through [the checklist](#before-you-launch) first. Once it's on a public address, anyone can find it, and the Masthead tells them that it's the Government's.

The Masthead also tells visitors that official sites end with .gov.my and use HTTPS, so serve it from such an address.

### To Vercel

1. Push the project to a Git repository of your own, on GitHub, GitLab or Bitbucket.
2. In Vercel, add a new project and import that repository. Vercel recognises Next.js, so leave its build settings as they are. There are no environment variables to add, unless your sign-in or data needs some.
3. Deploy. This puts the site on a public address that ends in .vercel.app, so add your .gov.my domain in the project's settings right after.

From then on, Vercel deploys each push to the main branch, and gives each other branch a preview address of its own. Keep those private with Deployment Protection, in the project's settings.

### To any Node.js server

The server needs Node.js 22.19 or later. Copy the project there without `node_modules` and `.next`, then in its folder:

```sh
npm ci
npm run build
npm start
```

It listens on port 3000. To choose another, run `npm start -- --port 8080`, or set the `PORT` environment variable. Have the server's process manager, such as systemd, start it again after a crash or a restart.

If the server can't reach Google Fonts, or is too small to build on, build elsewhere. Copy `.next`, `public`, `package.json`, `package-lock.json` and `next.config.ts` to it, and run `npm ci --omit=dev` and `npm start` there.

Put a reverse proxy, such as nginx, in front of it for HTTPS. **Have the proxy pass on the `Host` header it receives**, which in nginx takes `proxy_set_header Host $host;`. Without it, Next.js takes a posted form for one from another site and refuses it, so registering, sending an application, and signing in and out fail.

## Before you launch

- [ ] **The service is official.** A Malaysian government agency runs it, so it may show the Masthead and [national marks](https://github.com/amerfathullah/myds-design-md/blob/main/apps/docs/content/docs/design/%28foundation%29/national-marks.mdx).
- [ ] **Logos.** Your agency's logo replaces `public/logo.svg`, which the Navbar, the Footer and the browser's tab show. If your agency has to show the Jata Negara there, the tab has another icon, set in `siteIcon` in `src/site-settings.ts`, as a national mark isn't an icon. `/favicon.ico` redirects to whichever icon that names.
- [ ] **Names.** `site` in both dictionaries has your service's and agency's names, and `name` in `package.json` is yours.
- [ ] **Masthead wording.** You have read `masthead` in both dictionaries, and it's true of your site: its address ends with .gov.my, and it uses HTTPS.
- [ ] **Text.** `home` in both dictionaries describes your service, not "Sample Permits", and someone fluent has read the Malay.
- [ ] **Links.** The Navbar's and Footer's links, in `src/components/page-frame.tsx`, are the ones your service needs, and each one works.
- [ ] **Components pages.** They're [deleted](#the-components-pages), and so is the Footer's link to them.
- [ ] **Sign-in.** `signIn` in `src/auth.ts` checks who signs in, and `signOut` ends the session.
- [ ] **Registration.** `register` in `src/auth.ts` creates accounts and checks the code it sent, and the notice on the code's screen is removed.
- [ ] **Terms of use.** `terms` in both dictionaries has the terms your agency has approved.
- [ ] **Applications.** `sendApplication` in `src/send-application.ts` saves them, and the notice on the form's last page is removed.
- [ ] **The dashboard is closed.** Opening `/en/dashboard`, or an application's page under it, without signing in doesn't show it.
- [ ] **Sample data.** `getApplications` and `getApplication` in `src/data/applications.ts` return real data, and `sample-applications.ts` is deleted.
- [ ] **Withdrawing.** `withdrawApplication` in `src/withdraw-application.ts` withdraws the application, or its button is removed.
- [ ] **The dashboard's notice** about sample data is removed.
- [ ] **Cookies.** If you added analytics, visitors are asked for consent first.
- [ ] **Accessibility.** The tests pass, and someone has gone through every page with a keyboard and a screen reader.
