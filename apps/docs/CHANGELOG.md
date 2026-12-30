# @govtechmy/myds-docs

## 1.0.13

### Patch Changes

- Updated dependencies [f34f516]
  - @amerfathullah/myds-react@3.0.1

## 1.0.12

### Patch Changes

- deb5c3a: The design guideline's Colour page says that some components' filled parts, such as a primary button and a checked Checkbox, use primitive colours on purpose and look the same in both themes (EN/MS).
- 69e8523: `@amerfathullah/myds-react/icon` no longer exports `MalaysiaFlagIcon` or `JataNegaraIcon`, which 2.x deprecated. Both are national marks, not icons: they tell citizens that the Government runs a site, so only an official service may show one. The entry's other 218 icons haven't changed. The Masthead still shows the flag, and renders as before. The Jata Negara is no longer in the package.

  The docs' National marks page (EN/MS) says that version 3 removed them.

  ### Migrating from 2.x
  - **`MalaysiaFlagIcon`**: if your official service showed the flag with it, use the Masthead, which shows the flag itself.

    ```tsx
    import {
      Masthead,
      MastheadHeader,
      MastheadTitle,
    } from "@amerfathullah/myds-react/masthead";

    <Masthead>
      <MastheadHeader>
        <MastheadTitle>Official Malaysian Government Website</MastheadTitle>
      </MastheadHeader>
    </Masthead>;
    ```

  - **`JataNegaraIcon`**: if your official service shows the Jata Negara, supply the image yourself, through the Navbar or Footer logo slot, as you supply an agency logo.

    ```tsx
    import { NavbarLogo } from "@amerfathullah/myds-react/navbar";
    import { FooterLogo } from "@amerfathullah/myds-react/footer";

    <NavbarLogo src="/jata-negara.svg" alt="">
      Jabatan Digital Negara
    </NavbarLogo>;

    <FooterLogo
      logo={<img src="/jata-negara.svg" alt="" width={28} height={28} />}
      logoTitle="Jabatan Digital Negara"
    />;
    ```

  - **Any other site**: remove both. Only an official service may show a national mark.

- bb1fa2c: The design guideline has a Multistep page (EN/MS): its anatomy and states, going back, how it looks on a phone, how many steps to use, its colours, and when to use a Task list, Progress bar or Tabs instead.
- 6d72776: Add `Multistep`, which shows the steps of a form or flow and how far through them the person is. Import it from `@amerfathullah/myds-react/multistep`.

  - **`current`** is the number of the step the person is on, from 1. The steps before it are completed. Your app keeps the step and has the buttons that go on.
  - **On small screens**, below 768px, it shows "Step 2 of 4" and the current step's title over a bar for each step.
  - **Going back:** a title with an `href`, or a link or button through `asChild`, goes back to its step once the person is past it.
  - **`invalid`** on `MultistepItem` marks a step that needs correcting.

- 73dd271: The design guideline's Navbar page says that a site may mark the link to the page people are on, and how: `aria-current="page"` on the link, and a mark that isn't colour alone (EN/MS). The component still doesn't mark it by itself.
- 5943937: The Next.js installation guide (EN/MS) now offers the MYDS boilerplate for Next.js before the manual steps, with the command to create a project from it.
- 62679fa: Add `ProgressBar` (`@amerfathullah/myds-react/progress-bar`), which shows how far along a task is.

  ```tsx
  <p id="upload">Uploading documents</p>
  <ProgressBar value={60} aria-labelledby="upload" />
  ```

  - **Amount:** `value` is out of `max`, which is 100 by default. Without a `value`, or with `null`, a segment slides along the bar, for a task whose amount isn't known yet.
  - **Look:** `variant` is `primary` (default), `success`, `warning` or `danger`, and `size` is `small` (4px) or `medium` (default, 8px).
  - **Name:** it draws the bar alone and has no default name. Name it with `aria-labelledby` or `aria-label`.
  - **Motion:** the fill moves to a new value over 400ms. Under `prefers-reduced-motion` it jumps, and the segment stays still.

  `@amerfathullah/myds-style` adds the `animate-progress` animation that the segment uses. The docs have a design page and a develop page for the component (EN/MS).

- 801c55c: `CookieBanner` no longer takes `modal`, and `RadioHintText` no longer takes `htmlFor` or `form`. 2.x deprecated all three, and none did anything. Both components look and behave as before.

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

- d76415b: The design guideline has pages for Masthead, Navbar, Footer, Input OTP, Theme switch, Spinner and Link (EN/MS), which it lacked. They describe the components as built, and when to use each one or something else.
- 665499b: The docs' SPLaSK Compliance page (EN/MS) now says what SPLaSK is and how it checks a site, and shows which `splwpk-*` tag goes on which MYDS component. The site's menu no longer calls SPLaSK an accessibility testing tool.
- fa9a85d: `useTheme` and `ThemeSwitch` now throw outside a `ThemeProvider`. In 2.x they fell back to a default that couldn't change the theme, so a missing provider left a switch that responded but did nothing. `ThemeContext` no longer has that default, so `useTheme`'s error reaches you. It begins:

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

- Updated dependencies [53b5173]
- Updated dependencies [69e8523]
- Updated dependencies [6d72776]
- Updated dependencies [62679fa]
- Updated dependencies [801c55c]
- Updated dependencies [fb2c88d]
- Updated dependencies [2ed8624]
- Updated dependencies [119bc30]
- Updated dependencies [435f708]
- Updated dependencies [deb5c3a]
- Updated dependencies [eb9e677]
- Updated dependencies [fa9a85d]
  - @amerfathullah/myds-react@3.0.0
  - @amerfathullah/myds-style@2.5.0

## 1.0.11

### Patch Changes

- Updated dependencies [ee85029]
- Updated dependencies [9cbf499]
- Updated dependencies [9a7252d]
- Updated dependencies [e3f466d]
  - @amerfathullah/myds-react@2.4.0
  - @amerfathullah/myds-style@2.4.0

## 1.0.10

### Patch Changes

- d256247: The design guideline's text (EN/MS) now matches what the library does and what its own images and videos show:

  - **Radio and Switch** list every size. Radio's Large and Switch's Small were missing.
  - **Toast** says that only an Error toast interrupts a screen reader, and gives its slide as `easeoutback.medium` (400ms), as the Motion page does.
  - **Table** says which order a first sort click gives, that a third click removes the sort, and that below 768px an expanded column wraps its text.
  - **Overview** no longer lists a Theme Customizer, which was never built.

- 32da2a6: The rest of the design guideline's type scale and its easings have tokens, and a Dialog can be wide enough for a form.

  - **Type sizes:** `text-heading-3xs` (16/24, for `<h5>`), `text-heading-4xs` (14/20, for `<h6>`), `text-body-2xs` (10/12), `text-body-2xl` (24/32), `text-body-3xl` (30/38), `text-body-4xl` (36/44), `text-body-5xl` (48/60) and `text-body-6xl` (60/72). `full.css` has them all.
  - **Easings:** `ease-easeout`, cubic-bezier(0, 0, 0.58, 1), and `ease-easeoutback`, cubic-bezier(0.4, 1.4, 0.2, 1). Tailwind's `ease-linear` is already the guideline's `linear`.
  - **`size` on DialogBody:** `large` takes a dialog up to 800px, for a form. `default` stops at 512px, as before.

  `clx` from `@amerfathullah/myds-react/utils` knows the new classes, so the later of two sizes or easings wins.

- 32da2a6: The library now takes the sizes, corners, colours and motion that the design guideline gives, where the two differed. Upgrade both packages together.

  **The change you're most likely to see: a page's text is now Inter.** Inter is the default font of the Tailwind import and of `full.css`, where a page with no font class used the system's own. If your page has `font-body` on its root, nothing changes. If you set `--font-sans` in your own `@theme`, or a font on `<html>` or `<body>`, yours still wins. To keep the system font, add `@theme { --font-sans: ui-sans-serif, system-ui, sans-serif; }`. Headings still need `font-heading` for Poppins.

  **Sizes and corners**

  - **Small buttons have 6px corners,** where they had 8px. That includes the buttons that other components draw, such as a calendar's days, the date pickers' triggers, a dialog's close button and the SkipLink. Medium and large keep 8px. To keep 8px, pass `rounded-md`.
  - **`ButtonIcon` in a large Button is 24px,** where it was 20px. A large icon-only button is 4px larger with it.
  - **Tag's `default` mode has 6px corners,** where it had 8px.
  - **AlertDialog stops at 400px wide,** where it stopped at 512px. To keep 512px, pass `className="sm:max-w-lg"` to AlertDialogContent. A long title now wraps clear of the close button, where it ran under it.
  - **A toast is 300 to 600px wide,** by its text, from 768px up, where it was always 336px. Below that it still spans the window.
  - **Search results scroll past 400px.** SearchBarResultsList does this itself, so you can drop `max-h-[400px] overflow-y-scroll` from its `className`. Pass another `max-h-*` to change the limit.

  **Text**

  - **`text-body-xl` is 20/28,** where it was 20/30. SummaryListHeader follows it.
  - **Text off the type scale is now on it:** a small Radio's hint, a tooltip and a table's headers are 12/18 (were 12/16), a large DateField, TimeField and Radio label 18/26 (were 18/28), InputOTP's digits 36/44 (were 36/40) and an accordion's trigger 16/24 (was 16/16), which makes each closed item 8px taller.

  **Colour**

  - **The overlay behind a Dialog, an AlertDialog and the Navbar's mobile menu is black at 50%,** where it was `gray-700` at 60%.
  - **A sorted column's header stays underlined** in DataTable, in every column of a multi-column sort. It was underlined only while hovered.

  **Motion**

  - **A toast slides up into place and back down, over 400ms, with `ease-easeoutback`.** It took 150ms, came from the top below 640px, and left to the right. One that's swiped away still goes to the right.
  - **The slide animations take 200ms,** where they took 300ms: `animate-slide-*`, `animate-accordion-slide-*` and `animate-collapsible-slide-*`, and so the Accordion, its chevron and the Masthead.

  DESIGN.md drops these from its Known Gaps. The two line heights that stay off the scale, a two-line agency name in the Navbar and a table's cells, are now marked as deliberate.

- Updated dependencies [32da2a6]
- Updated dependencies [32da2a6]
  - @amerfathullah/myds-style@2.3.0
  - @amerfathullah/myds-react@2.3.0

## 1.0.9

### Patch Changes

- Updated dependencies [b602f9d]
  - @amerfathullah/myds-react@2.2.2

## 1.0.8

### Patch Changes

- 89b98c7: The preset now has a class for every colour token its themes define, and `font-mono` names only fonts that can load.

  - **`bg-black-600` and `bg-black-950` have classes,** such as `bg-bg-black-600` and `border-bg-black-950`. The design guideline lists both tokens and both themes already defined them, but the preset generated nothing for them. `bg-black-600` is `gray-600` in light and `gray-400` in dark; `bg-black-950` is `gray-950` in light and `white` in dark. No component uses them.
  - **`font-mono` no longer names Roboto Mono,** which neither `full.css` nor the Tailwind import ever loaded. Text in it, and in `<code>`, `<pre>` and the like, which take the same font, is now in the system's own monospace font everywhere. It changes only where the reader has Roboto Mono installed or your page loads it. If yours does, set `--font-mono` in your own `@theme` to keep it.

  Five outline tokens that were commented out in `light.css` and `dark.css`, such as `otl-gray-600-20`, are gone. They never had an effect.

  DESIGN.md no longer lists any Defects. It now records two places where the library's colours differ from the guideline's, `txt-danger` and `txt-black-disabled` in light, and the docs (EN/MS) say how to name a Spinner.

- Updated dependencies [89b98c7]
  - @amerfathullah/myds-style@2.2.0

## 1.0.7

### Patch Changes

- b582f99: Some components now get the style their code names. Each named a class that nothing generates, so it had no effect. One colour token also takes its own scale.

  - **Dialog and AlertDialog have a shadow,** `shadow-card`, as the design guideline's images show. They asked for `shadow-lg`, which the preset doesn't generate. To remove it, pass `shadow-none` in DialogBody's or AlertDialogContent's `className`.
  - **A string `logoTitle` in FooterLogo is in Poppins,** through `font-heading`, as the Navbar's agency name is. It asked for `font-poppins`, so it rendered in Inter. If you copied `font-poppins` from the docs' Footer example for a title of your own, change it to `font-heading`.
  - **Medium and large SearchBars set their own text size,** `body-md` (16/24), where they took the size of the text around them. Nothing changes where that was already 16/24.
  - **InputOTP's caret blinks,** every 1.25s, and stays still when the user prefers reduced motion. It needs this version of `@amerfathullah/myds-style`; with an older one it stays still, as before.
  - **The Switch's focus ring shows at once,** where it faded in over 200ms. The track's colours still fade.
  - **`otl-warning-300` is a warning colour:** `warning-300` in light and `warning-700` in dark, where it was `danger-300` and `danger-700`. No component uses it. If you do, your outline turns from red to yellow; use `otl-danger-300` to keep it red.

  AnnounceBarDescription no longer names `min-height-[28px]`, which isn't a Tailwind class. It looks the same.

  DESIGN.md no longer lists these as Defects, and the docs (EN/MS) use the classes that exist.

  `full.css` in `@amerfathullah/myds-style` gains `animate-caret-blink` and loses `duration-1000`.

- Updated dependencies [b582f99]
  - @amerfathullah/myds-react@2.2.1
  - @amerfathullah/myds-style@2.1.1

## 1.0.6

### Patch Changes

- Updated dependencies [7bd11e5]
  - @amerfathullah/myds-react@2.2.0

## 1.0.5

### Patch Changes

- 095eb25: The docs' Accordion pages (EN/MS) now say that a disabled `<fieldset>` around the Accordion disables its triggers too. Accordion gains a Storybook story in a disabled fieldset, with one item open and one closed.
- bac8dd2: AlertDialog is now an alert dialog (`role="alertdialog"`) for every Variant, including when `variant` is left out, instead of a plain dialog (#303). AlertDialogContent rendered Dialog's DialogBody, whose Radix content is `role="dialog"`, so screen readers couldn't tell a confirmation or an error from any other dialog, and `getByRole("alertdialog")` found nothing. Dialog stays `role="dialog"`.

  - **Your role wins.** A `role` you pass to AlertDialogContent still replaces the default, for example `role="dialog"`.
  - **Nothing else changes.** The name (from AlertDialogTitle), the description (from AlertDialogDescription, after an `aria-describedby` you pass), focus at open, Escape, a press outside, `dismissible`, `onDismiss`, the close cross, `closeLabel` and focus return work as before. Nothing changes visually, and props and types are the same.

  **If you upgrade:**

  - Update tests and CSS that select an AlertDialog as a dialog, such as `getByRole("dialog")` or `[role="dialog"]`. Select `alertdialog` instead.
  - Move a form inside AlertDialogContent to Dialog, or pass `role="dialog"` to AlertDialogContent.
  - Give every alert dialog an AlertDialogDescription holding its message, so screen readers read it with the title.

  The AlertDialog docs (EN/MS) say when to use AlertDialog and when Dialog, ask for a description in every alert dialog, and list `role` in AlertDialogContent's props. Their first example gains a description, and the Dialog docs point to AlertDialog for confirmations and errors.

- 61e0580: AlertDialog's status icon is now hidden from screen readers (`aria-hidden="true"`), as Callout's and Toast's are. Before, it was an image with no name, and nothing told screen readers what kind of message the dialog held. Nothing looks different, and no prop changes.

  **If you upgrade:**

  - Make each alert dialog's title or description say what kind of message it is, in your site's language. The title can start with the Variant's name, such as "Ralat: Borang tidak dihantar", or its wording can say it. Before an action that can't be undone, ask in the title and say so in the description, such as "Padam draf ini?" with "Tindakan ini tidak boleh dibatalkan."
  - Update tests that look for an image inside an alert dialog.

  The docs (EN/MS) now explain this for AlertDialog and Toast. The AlertDialog and Toast examples, in the docs and in Storybook, have real titles and descriptions that follow it.

- c06b8d2: The useToast pages (EN/MS) now say that `toasts` holds every toast since that call's `subscribe()`, closed ones included, not only the active ones. Their sample subscribes, so it no longer logs an empty list, and the API heading reads `useToast`, not `useTheme`. The Toast pages say where AutoToast's `id` goes, and that a toaster you compose yourself keeps its closed toasts.
- 30bf6be: The develop Breadcrumb page's first Code tab (EN/MS) now imports the Breadcrumb parts from `@amerfathullah/myds-react/breadcrumb`, as the page's Import block does. It imported them from `@amerfathullah/myds-react/callout`, which exports only the Callout parts, so the copied snippet didn't build. The rest of the snippet is unchanged.

  The Breadcrumb and AnnounceBar stories' Usage blocks in Storybook import only names their entries export. The Breadcrumb block no longer imports `BreadcrumbEllipsis`, which the library doesn't have, and the AnnounceBar block no longer imports `AnnounceBarProps`, which its entry doesn't export. Neither block used the name.

- 8166794: BreadcrumbPage now renders the current page as plain text with `aria-current="page"`, instead of a disabled link. It rendered `role="link" aria-disabled="true"`, so browsers exposed a link to screen readers that nobody could follow. The WAI-ARIA breadcrumb pattern allows a current page that isn't a link, and the design guideline calls it "typically not clickable".

  - **Still marked as the current page.** `aria-current="page"` stays, and an `aria-current` you pass still replaces it.
  - **Nothing else changes.** The element, its classes and its `title` are the same, Tab skips it as before, and the props and ref types don't change.

  **If you upgrade:**

  - **Tests or CSS that find the current page** by `role="link"` or `aria-disabled` must change. Select `[aria-current="page"]` instead.
  - **An `aria-label` or `aria-labelledby` on BreadcrumbPage** is no longer valid, because ARIA doesn't allow naming plain text. To name an icon-only current page, put visually hidden text beside the icon, such as `<span className="sr-only">Your Page</span>`.
  - **To keep the disabled link,** pass `role="link" aria-disabled="true"`.
  - **For a real link,** use `<BreadcrumbLink href="…" aria-current="page">`.

  The docs (EN/MS) say how the current page is exposed, how to make it a link, and how to name an icon-only one.

- 337ddbe: BreadcrumbLink and BreadcrumbPage now render a `title` you pass, whatever their children. Before, the crumb's children replaced it: `<BreadcrumbLink title="Go to the home page">Home</BreadcrumbLink>` rendered `title="Home"`. An element child, such as a `<span>`, an icon or `asChild` around a router link, rendered `title="[object Object]"`, which screen readers read as the link's description, and an icon-only crumb named only by its `title` was announced as "[object Object]". An icon plus text, or `Page {n}`, rendered its children converted to text, such as `title="Page ,2"`, and a crumb with no children dropped the `title`.

  - **Your `title` wins.** A `title` you pass renders as given, with plain text, an element, an icon, an icon plus text, `Page {n}` or no children at all.
  - **The default is unchanged.** With no `title`, or a `title` of `undefined` or `null`, plain-text children still become the `title`, so a truncated crumb shows its full text on hover. Any other children still give no `title`.
  - **`title=""` now turns the hover text off.** It renders an empty `title`. Before, a plain-text crumb rendered its text instead.
  - **`asChild`.** A `title` on BreadcrumbLink now reaches the child it renders as given. A `title` on the child itself still wins over it.

  The props types don't change. A workaround that put `title` on the child of an `asChild` BreadcrumbLink, rather than on BreadcrumbLink, can stay.

  The docs (EN/MS) say that only a plain-text crumb shows its full text on hover, that any other crumb should be given its full text in `title`, and that an icon-only BreadcrumbLink is named with `aria-label`, not `title`.

- 8b4f54a: The calendar in `DatePicker` and `DateRangePicker` now names its controls in the picker's `locale`, and you can rename the month view's year buttons in your site's language.

  - **Malay names under `locale="ms"`:** the calendar takes its names from react-day-picker's own `ms` locale. Screen readers announce the `<nav>` as "Bar navigasi", the day view's buttons as "Pergi ke bulan sebelumnya" / "Pergi ke bulan seterusnya", the grid as "Oktober 2026", the weekday headings in full ("Ahad" … "Sabtu"), and the day buttons like "Jumaat, 30 Oktober 2026, dipilih". Before, they were English inside an element marked `lang="ms"`.
  - **New `previousYearLabel` and `nextYearLabel` props** on both pickers, defaulting to "Go to the Previous Year" and "Go to the Next Year". They name the month view's year buttons, which no locale names, in every calendar the picker renders. For example, `previousYearLabel="Pergi ke tahun sebelumnya"` and `nextYearLabel="Pergi ke tahun seterusnya"`. They never reach the DOM.
  - **Named month and year grids:** the month view's grid is "Pilih bulan" / "Choose the Month", and the year view's grid "Pilih tahun" / "Choose the Year". They had no name. Opening either view no longer logs React's missing-key warning.
  - **New wording of English day buttons:** under `locale="en"` the calendar uses react-day-picker's `enGB` names, so day buttons read "Friday, 30 October 2026, selected" instead of "Friday, October 30th, 2026, selected". Its other English names are unchanged.

  Nothing changes visually: the same elements, classes and text render, the week still starts on Sunday, and the triggers read as before.

  The docs (EN/MS) say the calendar's names follow `locale`, and document `previousYearLabel` and `nextYearLabel`.

- c457555: In DatePicker's and DateRangePicker's calendars, pressing previous or next until it reaches `minYear` or `maxYear` no longer drops focus to `<body>`. The button keeps focus: until focus moves on, it's `aria-disabled="true"` instead of `disabled`, looks the same, and does nothing. This applies to the day view's month buttons and the month view's year buttons. No props or types change.

  **If you upgrade:** tests that expect `disabled` on the calendar's previous or next straight after a press on it should expect `aria-disabled="true"` until focus leaves it.

  The docs (EN/MS) say so.

- 40ae1bc: DatePicker and DateRangePicker no longer let anyone pick a day outside `minYear` and `maxYear`. Before, the arrow keys, PageUp, PageDown, Home and End walked past them, and a click could pick the few days past them that the first and last months show.

  - **Days outside the limits are disabled,** and look like any other disabled day. Your own `disabled` still applies.
  - **The calendar opens on the nearest month inside the limits** when today, or the value, is outside them. With `maxYear={2008}` and no value, it opens on December 2008 instead of today.
  - **A value outside the limits stays as it is,** and the trigger still shows it.

  No props or types change.

  **If you upgrade:** the default limits, 1900 to 2099, count too. If people need to pick a date outside them, set `minYear` or `maxYear`.

  The docs (EN/MS) say so.

- 0f54355: The calendar in DatePicker and DateRangePicker now marks today whether or not it's picked. Today was set apart only by its text colour, 2.02:1 from the other days' in light and 1.97:1 in dark, and it lost that once it was picked or inside a range.

  - **Today's number now has a 2px underline,** in its own colour. On an enabled day of the month shown, it contrasts at least 4.9:1 with what's behind it in both themes. It's the underline that forced colours draw, now in normal colours too. An unpicked today keeps its `txt-primary` text.
  - **A disabled today now looks disabled.** It kept its full `txt-primary` text, as if it could be picked. It's now `txt-black-disabled`, as other disabled days are, and so is its underline.
  - **Everything else looks the same as before:** other days, the month and year views, focus rings, forced colours and sizes.

  The design guideline's Date picker page (EN/MS) describes the underline.

  `full.css` in `@amerfathullah/myds-style` gains `[.today_&]:underline`, `[.today_&]:decoration-2`, `[.today_&]:underline-offset-4` and `[.today:not(.selected)_&]:not-disabled:not-aria-disabled:text-txt-primary`, and loses `[.today:not(.selected)_&]:text-txt-primary`.

- 01e7c41: Dismissing a Callout no longer drops focus to `<body>`. When the `dismissible` cross or a `CalloutClose` dismisses the callout while focus is inside it, focus moves, without scrolling, to the first control after the callout's place, else the last one before it, whether a key, a click or a tap dismissed it. In a dialog or a popover, only its own controls count, else the dialog or popover itself takes focus. With nothing on the page to take it, focus stays on `<body>`.

  - **Your `onDismiss` wins.** If it moves focus, focus stays where it put it. If it swaps the callout for other content, such as a button that shows it again, focus goes to that content, and if it unmounts the Callout, focus goes to what follows.
  - **Nothing else changes.** No props or types change, and the markup and styles are the same. The root's ref gets the same calls as before, including a React 19 callback ref's cleanup.

  The docs (EN/MS) say where focus goes after a dismissal, and ADR-0019 records the rule for every component that removes the element that has focus.

- fd1d8ac: The Callout develop pages (EN/MS) show code you can copy as it is, and the Malay page says what the English one does. The Usage import brings in all five parts, `CalloutClose` among them, and `Button`, which the examples use. The opening Code tab imports `Button` too, and its preview's button says "Call to Action", as its code does. Before, the English Anatomy and the Dismissible samples that wrap their button in `CalloutClose` didn't import it, and the opening, Variant, Layout and Dismissible samples didn't import `Button`. Layout says a callout with `CalloutContent` is stacked whether or not it has an action, and its stacked preview is the success callout its Code tab shows. The Malay page now has that Layout section (Susun Atur), `CalloutClose` in its Anatomi block, and Variant comments that match the English ones, and its intro calls the component a callout. Neither page mentions a render prop on `CalloutAction`, which has none: the action sample dismisses the callout through `CalloutClose`. The Dismissible previews do what their samples do. In the basic one, only the cross dismisses, with no alert. In the action one, the action button, wrapped in `CalloutClose`, dismisses it too, and `onDismiss` alerts first. On the Malay page, the previews' buttons, the close button's name ("Tutup"), the alert and the console message are in Malay. The action button, the close button's name, the alert and the console message are the same as in its samples.

  The Callout story's Usage block in Storybook imports what it uses.

- 9859bd4: Callout is now a note (`role="note"`) for every Variant, including when `variant` is left out, instead of an assertive alert. A note isn't a live region, so screen readers read a callout in reading order with the rest of the page and don't announce it when it appears. As an alert, a callout interrupted the user when it was inserted: one that appeared after the user acted, or every callout on a page reached by client-side navigation, even an Information callout.

  - **Your role wins.** A `role` you pass still replaces the default, whatever the Variant.
  - **Names.** An `aria-label` or `aria-labelledby` you pass names the note, for example `aria-label="Notis"`.
  - **Nothing else changes.** Nothing changes visually: the same elements, classes and icons render. Callout's props and ref types are the same, and its ref is still the root `<div>`. CalloutTitle keeps `role="term"` and CalloutContent `role="definition"`.

  **If you upgrade:**

  - Pass `role="alert"` to a callout that appears after the user acts and must be announced, such as an error after a failed submit.
  - Update tests or CSS that select Callout by `[role="alert"]`.

  The docs (EN/MS) say when to pass `role="alert"`, and list `role` in Callout's props.

- f6d8bf8: Callout's status icon (the `<svg>` it picks by Variant) and the cross in a `dismissible` callout's close button are now hidden from assistive technology (`aria-hidden="true"`). Before, each was an image with no name: screen readers met an image that said nothing, and nothing told them the Variant. Nothing changes visually: the same elements, classes, icons and sizes render.

  - **The close button.** It's still named "Close", or by `closeLabel`. Its cross is hidden as Pill's remove cross is.
  - **Roles.** Hiding the icons changes no role: Callout is a note (`role="note"`), or the `role` you pass. CalloutTitle keeps `role="term"` and CalloutContent `role="definition"`.
  - **Nothing else changes.** Callout's props and ref types, and CalloutContext's value, are the same. An icon you import on its own, such as `InfoIcon` or `CrossIcon`, renders as before, with no `aria-hidden`.
  - **The title says the Variant.** Callout adds no text, prop or attribute for it. The icon and the colour don't reach screen readers, so the title must say it.

  **If you upgrade:**

  - Make each callout's title say its Variant, in your site's language. Its wording can say it, such as "Permohonan anda tidak dihantar", or it can start with the Variant's name, such as `<CalloutTitle>Ralat: Borang tidak dihantar</CalloutTitle>`. Where the design can't show that word, start the title with visually hidden text, `<span className="sr-only">Ralat: </span>`, instead of a visible name, never as well as one.
  - Update tests that look for an image inside a callout.

  The docs (EN/MS) say the title must say the Variant and show how. Every Callout title that was "Title" or "Tajuk" in the docs and stories now starts with its Variant's name, such as "Error: Form not sent", and so do the Dismissible previews' titles. The Storybook demo's title follows its `variant` control. The `variant` prop's descriptions in the docs and Storybook say it sets the colour and the icon, and that the title must say the Variant.

- d7f56c1: Checkbox's and RadioButton's props types no longer take `children` or `asChild`. Both components always rendered their own indicator, so neither prop ever worked:

  - **`children`:** the text never showed and didn't name the control, so a screen reader announced a checkbox or radio with no name.
  - **`asChild`:** the control was missing unless it was checked or selected. A checked Checkbox was a `<span>` that couldn't be clicked or tabbed to, and choosing another radio made the one before it disappear. JavaScript callers, which TypeScript doesn't check, now get the normal button.

  If TypeScript now rejects your code, remove `asChild`, and move the text into a label:

  - `<Label><Checkbox /><span>Auto-delete notifications</span></Label>`
  - `<RadioItem><RadioButton value="email" id="email" /><RadioLabel htmlFor="email">Email</RadioLabel></RadioItem>`

  The Radio develop pages (EN/MS) now say that RadioButton doesn't take the two props, and how to name it.

- e62a54d: More built-in accessible names that were fixed in English can now be renamed in your site's language. Each keeps its English default.

  - **New `closeLabel` prop** on `DialogBody` and `AlertDialogContent`, defaulting to "Close". It names the close button in the top-right corner, for example `closeLabel="Tutup"`. `hideClose` still removes the button, and an `aria-label` still goes to the dialog.
  - **New `closeLabel` prop** on `Pill`, defaulting to "Close". It names the remove button that `onDismiss` adds. Pills often sit side by side, so give each its own name, for example ``closeLabel={`Buang ${name}`}``. Pill's other props still go to its container.
  - **Pill's remove button is now named "Close" instead of "close button".** The name now sits on the `<button>` itself, and the cross icon inside it is hidden from assistive technology (`aria-hidden="true"`).
  - **New `viewportLabel` and `announceLabel` props** on `AutoToast`. `viewportLabel`, default "Notifications ({hotkey})", names the region that holds the toasts; Radix replaces `{hotkey}` with F8, so `viewportLabel="Pemberitahuan ({hotkey})"` gives "Pemberitahuan (F8)". `announceLabel`, default "Notification", is what screen readers announce before each toast's text, for example `announceLabel="Pemberitahuan"`. Don't pass an empty `announceLabel`: Radix logs an error.
  - **An `aria-label` on `SearchBarResultsList` now names the listbox.** cmdk used to overwrite it with its own "Suggestions". The default is still "Suggestions", and cmdk's `label` still works; when you pass both, `aria-label` wins.

  None of the new props reaches the DOM. Nothing changes visually: the same elements, classes and icons render.

  The docs (EN/MS) document the new props and default names. The Toast docs also explain the `label` on `ToastViewport` and `ToastProvider` for toasts composed by hand. The docs site names its toast region, toast announcements and the community page's dialog close button in the page's language.

- abad11c: Icon-only controls that screen readers announced as just "button" now have accessible names, in English by default, and you can rename each one in your site's language.

  - **New `closeLabel` prop** on `Callout`, `AutoToast` and `CookieBanner`, defaulting to "Close". It names a close button you don't render yourself: Callout's `dismissible` cross, each AutoToast toast's close button, and CookieBanner's close cross. For example, `closeLabel="Tutup"`. It never reaches the DOM. Every other prop still goes where it went before: Callout's to its `role="note"` container, AutoToast's to each toast, CookieBanner's to its region.
  - **Default names on icon-only parts you render:** `ToastClose` is named "Close", `SearchBarSearchButton` "Search" in every size, and `SearchBarClearButton` "Clear". An `aria-label` you pass replaces the default, for example `aria-label="Cari"`.
  - **Hidden decoration:** AutoToast's status icon and countdown bar are now hidden from assistive technology (`aria-hidden="true"`). They were a `role="img"` and a `role="progressbar"` with no name or value, so they told screen readers nothing. The toast's title carries its meaning.

  Nothing changes visually: the same elements, classes and icons render.

  The docs (EN/MS) document `closeLabel` and the default names, and the docs site names these controls in the page's language.

- 502938b: The docs site's own images are now served from the docs site itself, not from upstream's CloudFront bucket (ADR-0006). Its 22 files under `/common/` (the hero, the home page's preview illustrations and "about" icons, the `-dark` copy of each, the logo and the Jata Negara) are copied unchanged into `public/common`, at the paths the pages and components already use, so none of them changes. The locale redirect leaves `/common/` alone, and the image loader serves it from `public/`, as they do `/design/`. `check-design-files` now also fails when a docs page or component references a file under `/common/` that the repository doesn't hold, counting the `-dark` copy that `darkify()` requests for each preview illustration and "about" icon.
- adc33c5: An unchecked Checkbox and Radio, and a Switch that's off, can now be seen in both themes. An empty box or circle was only an outline at 1.27:1 against the page in light and 1.19:1 in dark, and an off Switch only a track as faint.

  - **They now have a 1px `gray-500` border,** 5.28:1 against the page in light and 3.36:1 in dark. It is `bg-black-500`, and `bg-black-700` while hovered. A DataTable's row checkboxes and radios, and the checkboxes in a `multiple` Select's options, have it too. The Switch's track and thumb keep their colours.
  - **Everything else looks the same as before:** checked, indeterminate and disabled controls, focus rings, forced colours and sizes.
  - **To recolour the border,** pass Checkbox, RadioButton or ToggleThumb a border colour through `className`, such as `border-danger-600 hover:border-danger-700`. It applies while the control is enabled and unchecked. If your `className` already sets a border colour, note that a disabled Checkbox or RadioButton now keeps its faint border instead, and that without a `hover:` colour the hovered border is now `bg-black-700`, not `otl-gray-300`.
  - **This departs from the design guideline,** whose Checkbox, Radio and Switch images draw a fainter outline and track. DESIGN.md records it as a Divergence, and the guideline's Radio and Switch pages (EN/MS) describe the hovered border.

  `full.css` in `@amerfathullah/myds-style` gains `border-bg-black-500`, `hover:border-bg-black-700`, `disabled:border-otl-gray-200`, `disabled:hover:border-otl-gray-300`, `disabled:data-[state=unchecked]:border-otl-gray-200`, `disabled:data-[state=unchecked]:hover:border-otl-gray-300`, `has-[:disabled:not(:checked)]:border-otl-gray-200`, `has-[:disabled:not(:checked)]:hover:border-otl-gray-300`, `peer-disabled:border-transparent` and `peer-disabled:hover:border-transparent`, and loses nothing.

- a350f9b: CookieBanner now sits where the design guideline's "Cookie banner location" puts it: across the bottom of the window below `md:` (768px), and in the bottom-left corner from `md:` up. It used to sit bottom-right, touching the window's edges on a phone. From `md:` up a toast sat over it there, and took the clicks meant for its "Reject all" and "Customise" buttons. Toasts stay bottom-right, so from 908px up the two no longer overlap. From 768 to 907px a toast can still cover the banner's right side.

  - **Below `md:`.** The banner stretches across the window, 18px from its left, right and bottom edges, with 18px padding. Nothing caps its width here: it's the window's width less 36px.
  - **From `md:` up.** It's 500px wide, border and padding included, 24px from the window's left and bottom edges, with 24px padding. Its padding used to widen at `sm:` (640px); it now widens at `md:`.
  - **Height cap.** It's never taller than the window less its bottom gap: 18px below `md:` and 24px from `md:` up. Its content scrolls inside it beyond that.
  - **Page padding.** While it's shown, the inline `scroll-padding-bottom` on `<html>` and `padding-bottom` on `<body>` are its height plus its new bottom gap.
  - **Unchanged.** The action row still stacks below `sm:`, and `CookieBannerPreferencesTrigger` is still full width below `sm:`. The slide-in, the close cross, the z-index and the focus behaviour are as before. No props, types or exports change.

  **If you upgrade:**

  - From 768px up, the banner now covers the bottom-left corner of the window, so check what you place there, such as chat or feedback widgets and back-to-top buttons.
  - On a phone it has 18px margins, so it no longer touches the window's edges.
  - A `className` that sets the banner's position must now also override its `md:` classes, such as `md:right-auto` and `md:ml-6`, which win from `md:` up. Its gaps are margins on a box fixed at `bottom-0`, so an unprefixed `bottom-auto` or `top-*` still moves it at every width.

  `full.css` in `@amerfathullah/myds-style` gains `mx-4.5`, `mb-4.5`, `md:right-auto`, `md:ml-6`, `md:mb-6`, `md:w-[500px]` and `md:p-6`, and loses `max-w-[500px]`, `sm:mr-4` and `sm:mb-4`.

  In `DESIGN.md`, the Page frame and the CookieBanner entry describe where the banner sits, and Known Gaps no longer lists its position as a Divergence. The docs (EN/MS) describe where it sits.

- 63af946: CookieBannerPreferencesTrigger with `asChild` now renders your element through Button, as `<Button asChild>` does. Before, the element got a stray `variant` attribute and none of Button's classes. `<CookieBannerPreferencesTrigger asChild><button type="button">Customise</button></CookieBannerPreferencesTrigger>` rendered `<button type="button" variant="primary-outline" class="w-full justify-center sm:w-auto">`: plain black text beside the other action buttons, with the browser's focus outline instead of the MYDS ring. HTML doesn't define a `variant` attribute, and React logged no warning. A component child, such as another library's button, received `variant` and `size` props it may read as its own.

  The same trigger now renders `<button type="button" class="group flex select-none items-center gap-1.5 rounded-md font-body font-medium focus-visible:outline-hidden transition disabled:cursor-not-allowed text-center active:translate-y-[0.5px] focus-visible:ring-3 focus-visible:ring-fr-primary bg-bg-white border border-otl-primary-200 text-txt-primary shadow-button hover:bg-bg-primary-50 disabled:bg-bg-white-disabled disabled:text-txt-primary-disabled disabled:border-transparent py-2 px-3 text-body-md w-full justify-center sm:w-auto">`, the same classes a trigger without `asChild` renders.

  - **No `variant` or `size`.** Your element gets no `variant` attribute, and a component child gets no `variant` or `size` prop.
  - **Button's classes and focus ring.** Your element, whether a `<button>`, an `<a>` or a component, looks and focuses like the trigger without `asChild`.
  - **The trigger's `variant` and `size`.** `variant` and `size` set on the trigger now style your element, and a `ButtonIcon` inside it takes the trigger's size.
  - **Still the same behaviour.** A click toggles the view and moves focus, your element's own `onClick` runs first, and a ref on the trigger resolves to your element.

  **If your child is a MYDS Button,** it now takes the trigger's `variant` and `size`, as any child of `<Button asChild>` does: the trigger's classes come last in its class list, so they win. `<CookieBannerPreferencesTrigger asChild><Button variant="primary-fill" size="medium">` rendered primary-fill, and now renders primary-outline. A child Button with another variant, such as `default-outline`, can now mix the two, keeping the hover classes the trigger's variant doesn't set. Set `variant` and `size` on the trigger instead. A child Button with the trigger's own `variant` and `size` looks the same as before.

  **If you put MYDS `<Button asChild variant="primary-outline" size="medium">` between the trigger and your element,** as a workaround, you can remove it. The trigger now does what the workaround did. Left in, it looks the same.

  The props types and `@amerfathullah/myds-style` don't change, and a trigger without `asChild` renders as before.

  The docs (EN/MS) now say what `asChild` does in the `CookieBannerPreferencesTrigger` props table.

- 9472d1b: CookieBanner is now a named page region instead of a modal dialog, so it no longer blocks the page, and only its own controls close it. As a dialog with no overlay, it hid the rest of the page from screen readers and kept Tab inside itself while open. It also caught the first click outside it, which closed it without reaching its target. Escape closed it too, so a visitor could dismiss it without choosing.

  - **A `<section>` named by its title.** CookieBanner renders a `<section>` that `CookieBannerTitle` names, so always include a title. An `aria-label` or `aria-labelledby` you pass takes precedence. It has no `role="dialog"`, `aria-modal` or `aria-describedby`, and it leaves the rest of the page alone: no `aria-hidden`, no `pointer-events: none`, no scroll lock. Its description is read in reading order.
  - **Rendered in place.** It renders where you put it, with no portal, and only in the browser, so a `defaultOpen` read from browser storage doesn't cause a hydration mismatch. It's now capped at the window's height less its bottom margin, and its content scrolls inside it beyond that.
  - **What closes it.** Only a `CookieBannerClose` (Accept, Reject or Save) and the close cross. A press outside it, focus moving outside it and Escape no longer close it. It calls `preventDefault()` on none of them, so a click outside reaches its target. `onOpenChange(false)` is called once per close. Every opening starts in the default view, and nothing resets the Customise view while the banner is open.
  - **Focus.** Opening it right after a visitor action, such as a click on "Cookie settings", moves focus to the banner. Opening it on page load or from an effect doesn't move focus. Closing it with focus inside moves focus back to what opened it, else to the next focusable element after it (SkipLink in the page frame), else to `<body>`, without scrolling the page. Tab and Shift+Tab move into and out of it in DOM order. Customise moves focus to the first preference, and a trigger that goes back, such as "Back", to Customise.
  - **Page padding.** While it's shown, it sets an inline `scroll-padding-bottom` on `<html>` and `padding-bottom` on `<body>` to its height plus its bottom offset, and keeps them up to date as it resizes. A control that takes focus then scrolls into view above it (WCAG 2.2 SC 2.4.11). When it closes or unmounts, it puts back the inline values that were there before.
  - **Handlers.** A `CookieBannerClose` or `CookieBannerPreferencesTrigger` runs your `onClick` first. If your handler calls `preventDefault()`, the banner stays open or the view stays. A trigger's `onClick` used to replace its toggle.
  - **Props.** CookieBanner takes every `<section>` attribute, such as `id`, `aria-label` and `style`, and forwards its ref to the `<section>`. `open`, `defaultOpen`, `onOpenChange`, `modal` and `closeLabel` never reach the DOM, so React no longer warns about them. `modal` is deprecated and does nothing; it's removed at the next major. `CookieBannerPreferences` is now a `<div>`, so block content inside it no longer nests in a `<p>`.

  **To migrate:**

  - Render CookieBanner first in `<body>`, before SkipLink.
  - Update tests and CSS that select it by `role="dialog"`. Select its region instead, for example by its title's name.
  - Drop `modal`, and any `onInteractOutside` or `onEscapeKeyDown` handlers. They're no longer accepted, and the banner already stays open until the visitor chooses.

  `full.css` in `@amerfathullah/myds-style` gains `max-h-[calc(100dvh-1.125rem)]` and `md:max-h-[calc(100dvh-1.5rem)]`, for the banner's height cap.

  The docs (EN/MS) say to render the banner first in `<body>`, describe what closes it, its focus and its page padding, and document its section attributes, its ref and the deprecated `modal`. Their previews render it in place. In Storybook, the CookieBanner story's docs page shows each story in its own frame, so the banner isn't cut off, and the story logs `onOpenChange`.

- 91f81f3: An `id` on the heading you pass `CookieBannerTitle` with `asChild` now names the banner (#213). The title registered its own id, or a generated one, while the heading rendered with yours, so the banner's `aria-labelledby` named an id that wasn't in the page. The banner then had no name, and Chromium no longer exposed it as a region. A heading with `id={undefined}` rendered with no id at all, and left the banner unnamed the same way.

  - **Your heading's `id` wins.** With `asChild`, a heading with its own `id` keeps it, and that id names the banner, even when you also pass `id` to `CookieBannerTitle`. A heading with no `id`, or `id={undefined}`, gets the title's `id`, else a generated one. If your heading's `id` changes, the banner follows it.
  - **Unchanged.** Without `asChild`, the `<h2>` still gets the title's `id`, else a generated one. Only one heading renders, with both the title's classes and yours, and both refs. An `aria-label` or `aria-labelledby` you pass `CookieBanner` still names it instead.

  Only a single element child is read. Nothing changes visually: the same elements and classes render.

  The docs (EN/MS) list `asChild` on `CookieBannerTitle`, and say that with it, your own heading's `id` names the banner.

- 697b46f: DataTable's header and body cells no longer render an `id`. Two DataTables on one page now repeat no id, and a table no longer takes an id such as `name` or `email` from the page around it.

  - **Which ids.** Each header cell rendered TanStack's header id, which is the column id for most headers, such as `name`, `_radio` or `_checkbox`. Each body cell rendered its cell id, `<row id>_<column id>`, such as `0_name`, `a__radio` or `0.0_email`. These were unique only within one table, so two tables with the same column ids repeated them, in every selection mode and with `nest`. A row id with a space, such as an `id_by` value of "Aminah binti Yusof", also gave an id that isn't valid HTML.
  - **They took an app's ids.** The first element with an id wins, so after a table with `name` and `email` columns, `<input id="email">` lost its `<label for="email">` and had no accessible name, and a section with `aria-labelledby="name"` was named "Name", by the table's header.
  - **Nothing read them.** Each header is still named by its own label, whose id comes from `useId()`, and radio selection keeps its `useId()` group name. `TableHead` and `TableCell` still render an `id` you pass them when you use Table directly. Nothing changes visually.
  - **Several React roots.** The ids DataTable still renders come from `useId()`. A page that server-renders and hydrates several separate React roots, such as islands, should give each root its own `identifierPrefix` (in `hydrateRoot` and the matching server render), or tables in different roots can still share ids.

  **If you upgrade:** selectors such as `#name`, `[id="0_name"]` and `[id="a__radio"]` no longer match. Select cells by position, role or text instead.

  The docs' naming example (EN/MS) no longer says each table on a page needs column ids of its own.

- f6715a0: DataTable's group rows now line up with their columns when columns are pinned. In a grouped header, a group cell stuck whenever any one of its columns was pinned, at `left: 0px` or `right: 0px`, and kept its span over the columns nobody pinned. Once the table scrolled sideways, or at rest when a right pin pushed cells to the box's edge, group labels sat over columns they don't head or never showed, a sticky group cell slid over the selection column's group-row cell, and a group's own tooltip trigger could be covered, even while focused.

  - **Group rows split at the pinned edge.** With anything pinned, each header and footer row is built per pinned region: left, unpinned, then right. A group whose columns are pinned and unpinned, or pinned to both sides, splits into one part per region. Each part heads only its own columns, sticks with them at its first column's offset on the left or its last's on the right (the offsets Table measures), is as wide as their sizes, and repeats the group's label. The part over a side's last pinned column draws its shadow.
  - **A group's controls render once,** in its first pinned part, or its first part if none is pinned, so a split group no longer has two Tab stops for one tooltip.
  - **Unchanged without pins,** and for ungrouped tables with or without pins: the markup is the same.

  A split group's label now repeats over each part, so a screen reader moving along the group row hears it once per part, and the columns under a part can render a little wider to fit its label. Group and placeholder header ids gain TanStack's `start_`, `center_` or `end_` prefix in a pinned table; column header ids don't change. Props and types don't change.

  The docs (EN/MS) say that `pin` works with grouped columns, and the docs' and Storybook's grouped examples give the Application group an id of its own instead of its Status column's.

- 8e41f09: DataTable's built-in controls now have English default names that tell rows apart, and you can rename each one in your site's language. Screen readers announced every row's selection control as just "checkbox" or "radio".

  - **Row selection controls:** each row's checkbox or radio is named "Select row N", where N numbers the rows the table shows from 1, top to bottom in the current sort, counting expanded sub-rows. The new `selection.rowLabel` renames them: a function is called with each row and returns its name, for example `` rowLabel: (row) => `Pilih ${row.original.name}` ``. A string also works, but gives every row's control the same name again.
  - **More `selection` options:** `selectAllLabel` names the select-all checkbox in `checkbox` mode (default "Select all rows"). `clearLabel` names the radio column's reset button, which had no name (default "Clear selection"). `columnLabel` sets the selection column's visually hidden header, which read "selection-column" (default "Select").
  - **Nested-row toggle:** `Cell.Expand`'s button is named "expand row", and the new `nest.expandLabel` renames it, as a string or a function of the row. The button now has `aria-expanded`, so screen readers say whether the row is expanded. The chevron icon no longer has a name of its own. `Cell.Expand` keeps its call signature.
  - **Header tooltips:** a column's new `meta.tooltipLabel` names its tooltip's trigger (default "Tooltip"). `TableTooltip` now declares `aria-label` and sends it to its trigger, so `<TableTooltip aria-label="Maklumat">` renames it.

  These options never reach the DOM. Nothing changes visually: the same elements, classes and icons render.

  The docs (EN/MS) document the new options, their defaults and `TableTooltip`'s `aria-label`, with Malay examples.

- 23c9bc0: DataTable's `<table>` can now be named. DataTable takes `aria-label` and `aria-labelledby`. Before, both type-checked in JSX, but DataTable dropped them without a warning, so no DataTable could be named, and screen reader users couldn't tell two tables on a page apart.

  - **They name the `<table>`.** Point `aria-labelledby` at a visible heading above the table, for example `<h2 id="pemohon">Senarai pemohon</h2>` with `aria-labelledby="pemohon"`. Where the page shows no title for the table, use `aria-label`, for example `aria-label="Senarai pemohon"`. If you pass both, `aria-labelledby` wins, as usual. The name holds while `loading` and with no rows, and server-rendered HTML carries it.
  - **There is no default name.** ADR-0008's English defaults are for controls with no text of their own, and a table's name describes your data. Without either prop, the table has no name, as before, and DataTable logs no warning.
  - **Only the `<table>` gets them.** Neither reaches the scroll wrapper or any other element. `className` still styles the scroll wrapper, as on Table. DataTable still takes no `caption`, `id`, `title` or children, so name a table with a heading and `aria-labelledby` rather than a `TableCaption`.
  - **Nothing changes visually.**

  **If you upgrade:** a non-string `aria-label` or `aria-labelledby` on DataTable, which TypeScript used to accept, is now a type error.

  The docs (EN/MS) add a section on naming the table, with a live example whose heading names it through `aria-labelledby`, and `aria-label` and `aria-labelledby` rows in DataTable's props. The page's main example names its table. Every DataTable story in Storybook names its table.

- adaef1d: DataTable's pinned columns no longer cover each other or leave gaps. With two or more columns pinned to one side, each one after the first stuck at the sum of the pinned columns' `size`s before it, but the table lays its columns out by their content, so a pinned column often renders wider or narrower than its `size` (a collapsed widenable column is at least 230px while its text is longer, a widened one stays on one line from `md:` up). Then the next pinned column covered the end of the one before it, where its header's sort, widen and tooltip buttons sit, so a click or a tap on them landed on the other column, or it left a gap that unpinned content scrolled through. On the right this happened at rest.

  - **Pinned columns stick at the widths they render.** Table measures its header's pinned cells as they render and resize, in the same measurement as its scroll padding, and sets each one's offset on its scroll box (`--table-pin-left-<n>` and `--table-pin-right-<n>`). DataTable's pinned cells stick at those, so pinned columns on one side touch at every scroll position, after a column is widened or collapsed, and when the window or the content changes their widths.
  - **Server markup is unchanged.** Until the table is measured, on the server and before hydration, pinned cells fall back to the old offsets.
  - **Pins wider than the box** no longer overlap either: they scroll with the table while they leave the other columns too little room (#381).

  A column's `size` is a preferred width: the table's width still adds up the sizes, but its columns render as wide as their content needs. Props and types don't change.

  The docs (EN/MS) describe a column's `size` as a preferred width: the table still lays columns out by their content, and pinned columns stick at the widths they render.

- 6e96b86: DataTable's pinned columns no longer hide the rest of the table on a narrow screen (#381). On a phone, columns pinned on both sides could cover every column between them, at any scroll position, and a pinned column's widen button could be out of the mouse's reach.

  - **When the pinned columns leave the others less than 100px**, the right-pinned ones now scroll with the table, and then, if that isn't enough, the left-pinned ones too. They pin again when there's room. Nothing changes in a table with more room, or in one that doesn't scroll sideways.
  - **A focused control stays in view**: if its column lets go, the table scrolls sideways to it.

  Props and types don't change. The docs (EN/MS) describe this under Pinned Columns.

- 1afbb83: DataTable's radio selection is now one radio group per table, so it's one Tab stop, keeps the arrow keys inside the table and submits its selected row with a form. A new `selection.name` names the form field. Disabled radios now look as the library's Radio does.

  - **One Tab stop per table.** The row radios share one `name`, so Tab stops on the selected row, or on the first row that can be selected while none is selected, instead of on every row. That includes a selected row that has since been made unselectable, in React 18 as well as 19. "Clear selection" stays a Tab stop of its own while a row is selected.
  - **The arrow keys stay in the table.** They move between the table's selectable rows and select each one, wrapping at the ends. In Chromium, they used to move into, and select a row in, the next radio DataTable or any other unnamed radio on the page. `onSelectionChange` is still called with `[]` on mount, and now once for each actual change, never again with unchanged ids, for example when the selected row is clicked again.
  - **New `selection.name`.** Inside a `<form>`, the table submits its selected row as `<name>=<row id>`, e.g. `pegawai=b` with `selection={{ id_by: "id", mode: "radio", name: "pegawai" }}`. Without `name`, or with an empty one, each table gets a name of its own from `useId()`. Make it unique within its form. Nothing is submitted while no row is selected, or once the selected row can no longer be selected, because a disabled radio isn't submitted. `checkbox` mode ignores `name`. Before, a radio DataTable submitted nothing.
  - **"Clear selection" is `type="button"`.** Inside a form, it clears the selection without submitting. Before, it submitted the form, and when it was the form's first submit button, Enter in a text field submitted through it, clearing the selection first.
  - **Disabled looks match Radio.** A selected row that can no longer be selected keeps `primary-600` at 30%, round, with its dot. Before, it painted almost the page's colour, so you couldn't tell which row was selected. A row that can't be selected is `bg-washed` at full opacity in its `otl-gray-200` border, instead of fading to 30%. An unselected radio no longer draws its dot in the page's colour.
  - **No warning.** The radios select on their change event, so React no longer logs "You provided a `checked` prop to a form field without an `onChange` handler" for each row, in the browser or on the server.
  - **No radio `id`.** The row radios no longer render the bare row id as their `id`, which repeated across tables. Their `value` is still the row id.

  `full.css` gains `checked:before:bg-bg-white`, `disabled:not-checked:bg-bg-washed` and `has-[:disabled]:has-[:checked]:opacity-30`, and loses `has-[:disabled]:opacity-30`, which nothing else used. DataTable also drops `has-[:disabled]:has-[:checked]::bg-primary-600` and `before:contents-['']`, which generated no CSS; the pinned columns' edge shadows are unchanged.

  The docs (EN/MS) describe the radio column's single Tab stop and arrow keys, `selection.name` and what a form submits.

- 9cc1a9f: DataTable's sort and widen buttons now always show, so keyboard, screen reader and touch users can sort and widen columns, and they have names. They didn't render below 1024px, and from 1024px up they stayed invisible, and out of the tab order, until the pointer hovered their header or the column was sorted or widened.

  - **Always shown.** In a `sortable` column the sort button shows, and in an `expandable` column the widen button shows. They show at rest, at every screen width, on touch screens too, whether or not the column is sorted or widened. Tab stops on each one, and focus stays on it after every press, including the one that clears a sort or collapses a column. They look as they did when their header was hovered.
  - **Names.** The sort button is named "Sort by {header}" and the widen button "Widen {header}", where {header} is the text the column's header renders, whether `header` is a string, a function or left out. A header that renders no text gives "Sort column" and "Widen column". The names stay the same whether the column is sorted or widened. The column's new `meta.sortLabel` and `meta.widenLabel` replace the whole name in your site's language, for example `sortLabel: "Isih mengikut Jawatan"` and `widenLabel: "Lebarkan Nama"`. These options never reach the DOM. The icons inside the buttons are hidden from assistive technology.
  - **State.** The primary sort column's header, the first in the sort, has `aria-sort="ascending"` or `aria-sort="descending"`. The other columns in a Shift+click multi-sort have none. The widen button has `aria-pressed`, `"true"` while its column is widened.
  - **`type="button"`.** Both buttons are `type="button"`, so a sort or widen press no longer submits a form around the table.
  - **Column header names.** Each column header is named by its text alone, not by the buttons and tooltip trigger inside it. Screen readers announced a header with a tooltip as "Age Tooltip", and the checkbox selection column's as "Select Select all rows"; they now announce "Age" and "Select". A header that renders no text is no longer named by the buttons inside it. The ids these names use come from `useId`, so they don't repeat across tables.
  - **No dead sort button.** A `sortable` column without an accessor, which can't sort, no longer renders a sort button that did nothing.

  Sorting itself doesn't change: a text column sorts ascending first and a number column descending first, and a third press clears the sort.

  `full.css` in `@amerfathullah/myds-style` no longer carries the classes that only the hidden buttons used: `lg:block`, `group-hover:visible`, `data-[sorted=true]:visible` and `data-[expanded=true]:visible`.

  The docs (EN/MS) say the buttons always show, give their default names, document `meta.sortLabel` and `meta.widenLabel` with Malay examples, and say a sorted header sets `aria-sort`. The design guideline's Table page says the expand and sort column buttons are always shown.

- 496cf6e: DataTable now truncates exactly its widenable columns, so a column that can't be widened shows all its text, and every widen press on clipped text reveals it (#192). DataTable used to decide once, when it mounted, from the `id` of each top-level entry in `columns`. `meta.expandable`, which adds the widen button, played no part.

  - **Widenable columns.** A column is widenable when it's a leaf column with `meta.expandable: true`, however it's defined: with an `id`, with `accessorKey` alone, inside a grouped header, or added after mount. DataTable works this out on every render. Its header, body and footer cells carry `data-expanded="false"` until the column is widened, and `"true"` once it is.
  - **Truncation.** A collapsed widenable column truncates its text at every width: one line, with an ellipsis where its content is text. Its cells keep `max-width: 230px`, which caps the text, not the column: the column is at least 230px wide while its text is longer, and takes its share of spare width.
  - **Wrapping.** Every other column wraps, at every width, `md:` and up included, so its text shows in full and makes its rows taller rather than the table wider. A widened column stays on one line from `md:` up and wraps below `md:`.
  - **Each widen press shows its result.** A widenable column defined without an `id`, inside a grouped header or added after mount showed all its text at rest, changed nothing on its first widen press and truncated on its second. It now starts truncated, and its first press reveals its text.
  - **Groups.** Group and placeholder header cells, and their footer cells, never carry `data-expanded`, even where a group shares an id with one of its leaves. A group column isn't widenable, so its `meta.expandable` no longer gives it a widen button.
  - **Focus rings.** A focused button that starts a cell of a column that can't be widened, such as an Edit button in an Action column, no longer loses the left side of its ring to the cell's `overflow: hidden`.

  Pinned columns' offsets and widths, and the table's width, don't change.

  **If you upgrade:**

  - A column with an `id` and no `meta.expandable` no longer truncates. Set `meta.expandable: true` to keep it truncated, which also gives it a widen button. In a table with pinned columns, give a long column that can't be widened a `size`, or it can be squeezed to its longest word.
  - Widenable columns defined without an `id`, inside a grouped header or added after mount now start truncated.

  `full.css` in `@amerfathullah/myds-style` drops `md:whitespace-nowrap` and gains `md:data-[expanded=true]:whitespace-nowrap`.

  The docs (EN/MS) rename "Expanding Columns" to "Widening Columns" ("Melebarkan Lajur"), say which columns truncate, how wide a collapsed column is, that other columns wrap and that a widened one wraps below `md:`, and advise giving a long column a `size` in a pinned table. They say "widen" for a column, keeping "expand" for nested rows. Storybook's PinnedColumns story gives its Action columns unique ids, so no React key repeats.

- e86676d: `DatePicker` and `DateRangePicker` now show a Close button under the calendar on small screens (#485). Below `lg:` the calendar opens in a dialog, and nothing on screen said how to leave it without picking a date: only Escape or a tap outside closed it.

  - **The button** closes the calendar, returns focus to the button that opened it and leaves the value alone. It comes last in the Tab order, so the calendar still opens with focus on the same day.
  - **New `closeLabel` prop** on both pickers, for the button's text. It defaults to "Close", or "Tutup" with `locale="ms"`.
  - **Short screens:** the dialog is no longer taller than the screen, which cut off the calendar at 400% zoom and on phones held sideways. The calendar scrolls, and the button stays in view.

  From `lg:` up, where the calendar opens in a popover, nothing changes.

  If your tests find the calendar's buttons by position, count the new one, last in the dialog.

- 4597325: The design guideline's Date Picker page (EN/MS) now says that picking a day closes the calendar and returns focus to the button that opened it, which then shows the date, as the pickers now do (#299). Picking a month or a year, the month and year headers, and previous and next keep the calendar open, and in a date range the From and To calendars each close on their own pick.
- db9cc57: The docs' DatePicker and DateRangePicker pages (EN/MS) now say that `true` inside a `disabled` array disables the whole picker, as `true` does, so `disabled={[isLocked, { before: new Date() }]}` disables it while `isLocked` is `true`. They also say that a rule that happens to match every day, such as `() => true`, disables only the days and leaves the picker focusable, and that `disabled={isLocked ? true : rule}` or a disabled `<fieldset>` disables the whole picker whatever the rule. The `disabled` row of each props table, and both pickers' `disabled` descriptions in Storybook, state the same rule.
- 59fd000: `DatePicker` and `DateRangePicker` can now be named by a Label. Screen readers announce each trigger by the field's label, then by what the trigger shows, so two pickers in one form no longer read as two "dd / mm / yyyy" buttons.

  - **New `aria-labelledby`, `aria-label` and `aria-describedby` props** on both pickers. They reach every trigger the picker renders: the dialog's trigger below `lg:` and the popover's from `lg:` up, both of them on DateRangePicker.
    - `aria-labelledby` takes a Label's `id`: `<Label id="dob">Date of birth</Label>` with `<DatePicker aria-labelledby="dob" />`. The trigger is announced as "Date of birth 12 Mar 2024", or "Date of birth dd / mm / yyyy" before a date is chosen. DateRangePicker's triggers are announced as "Travel dates From: 12 Mar 2024" and "Travel dates To: 20 Mar 2024", their prefixes following `fromLabel` / `toLabel` and `locale` as before.
    - `aria-label` names a picker with no visible label, in your site's language, and the date still follows it: `<DatePicker locale="ms" aria-label="Tarikh lahir" />` is announced as "Tarikh lahir 12 Mac 2024". If you pass both, `aria-labelledby` wins.
    - `aria-describedby` takes the id of a hint, which describes every trigger.
  - **Not `htmlFor`.** The pickers still take no `id`, so a Label's `htmlFor` can't name them, unlike the date field, and clicking the Label doesn't open the picker. Each picker renders its triggers twice, so one `id` would repeat, and a `<label for>` would replace the date in a trigger's name.
  - **Without the props, nothing changes.** The triggers have the same names, text and classes, with no `aria-labelledby` or `aria-describedby`. They have no default name.

  Nothing changes visually.

  **If you upgrade:** an `aria-label` or `aria-labelledby` you already passed, which TypeScript and plain JavaScript both allow, used to land on the open calendar's root, and now names the triggers instead. An `aria-describedby`, which was dropped, now describes them.

  The docs (EN/MS) name each picker with a Label, say that `htmlFor` doesn't work, and document the three props, and `fromLabel` / `toLabel` on DateRangePicker. Each picker's Storybook usage example names it with a Label, and a new story shows it.

- cbb245b: The design guideline's Date Picker page (EN/MS) now says, in step 4, that a year picked in the year list opens that year's month view, and a month pick then goes back to the day view, as the calendar and the page's demo video do (#298). It said a year pick went back to the day view. Pressing the year header again still goes back to the day view.
- 02b360f: The docs' DatePicker and DateRangePicker pages (EN/MS) now say that `true` disables the whole picker, and any other Matcher only the days it matches, and that a disabled `<fieldset>` around the picker disables it too, with `disabled` passed to its Label as well so the label dims. Both pickers' `disabled` descriptions in Storybook say the same.
- 9552311: The docs' DateRangePicker Props table (EN/MS) now lists `excludeDisabled`: `true` keeps disabled days out of the range, so a pick whose range would include a day `disabled` matches keeps the picked day and clears the other end, while picking the day an end already holds keeps the value. Storybook describes it the same way and no longer says it defaults to `true`; it defaults to `false`.
- ed7f54e: The design guideline's images and videos are now served from the docs site itself, not from upstream's CloudFront bucket (ADR-0006). Its 444 files under `/design/` (the Markdown images and the `-dark` copy of each, the `<Image>` files and the demo videos) are copied unchanged into `public/design`, at the paths the pages already use, so no page changes. The locale redirect leaves `/design/` alone, as it does `/assets/`, and the build reads each Markdown image's size from `public/`. Any other path, such as the site's own `/common/` assets, still loads from the bucket. A new `docs` workflow runs `check-design-files`, which fails when a guideline page references a file under `/design/` that the repository doesn't hold.
- dcd87e7: Escape now calls `onDismiss` on DialogBody and AlertDialogContent, as the close cross, a DialogClose or AlertDialogClose and a press outside already did (#304). Escape closed the dialog without it, so an `onDismiss` that resets a form or cancels a pending step went out of step when keyboard users closed the dialog the way they try first.

  - **Order.** Your `onEscapeKeyDown` runs first. Unless it calls `preventDefault()`, `onDismiss` runs, then `onOpenChange(false)`, and the dialog closes. With `preventDefault()`, the dialog stays open and `onDismiss` isn't called.
  - **Nested dialogs.** Escape closes only the top dialog, and calls only its `onDismiss`.
  - **`dismissible` is unchanged.** It is whether a press outside closes the dialog, `true` by default. Escape, the close cross and every DialogClose or AlertDialogClose close it either way, as the WAI-ARIA dialog pattern expects. `onDismiss` doesn't run when you change `open` yourself.
  - **Nothing else changes.** Presses outside, the close cross, DialogClose, focus, markup, pixels, props and types are as before.

  **If you upgrade:**

  - An `onDismiss` now also runs on Escape. If yours did something only a press outside or a close button should do, check it still fits.
  - `dismissible={false}` never blocked Escape. To keep a dialog open on Escape, call `event.preventDefault()` in `onEscapeKeyDown`, and keep a visible way to close it, so keyboard users aren't trapped.

  The Dialog and AlertDialog docs (EN/MS) and Storybook say what `dismissible` and `onDismiss` cover, and ADR-0018 records the decision.

- 9f05052: `Dialog` and `AlertDialog` now fit the screen, and scroll when their content is taller (#567). At 400% zoom, a dialog ran past the top and bottom of the screen, and nothing brought its title, actions or close button into view.

  - **Height:** at most the screen's, less 18px at the top and bottom.
  - **Keyboard:** Tab and Shift+Tab always bring the focused control into view, also when they go round from the last control to the first. The date pickers' calendar does this too.
  - **Focus at open:** a dialog opens at its top. When its first control is out of view there, focus goes to the dialog itself. An `autoFocus`, or an `onOpenAutoFocus` that calls `preventDefault()`, still decides.

  A dialog that fits looks and works as before, except that one of a line or two without padding is now 72px tall, to hold its close button, which stuck out of it. Check these in your own dialogs:

  - **A dialog you made as tall as the screen** needs `className="max-h-none"` on `DialogBody` or `AlertDialogContent`.
  - **Something placed past the dialog's edges** is now cut off, and scrolls into view. `className="overflow-visible"` shows it as before.
  - **A part straight inside `DialogBody` that has its own `overflow-hidden` or `overflow-y-auto`** now shrinks when the dialog doesn't fit. Add `shrink-0` to keep its height.

- 32b909c: A DialogFooter or AlertDialogAction with `align="start"` now gives Tab, screen readers and focus at open its actions in the order the screen shows them (#302). `start` draws its children last to first, with `action` after them, at the far right, or at the bottom below `sm:`. It used to do that with `flex-row-reverse` and `flex-col-reverse`, which move only the boxes, so Tab ran right to left (bottom to top on small screens), screen readers read the secondary action before the primary, and focus at open landed on the second action shown, or on `action`, shown last. It now renders its items in the order it draws them, and uses `sm:flex-row flex-col`, like `end` and `full`.

  - **The look is unchanged** for the docs' examples. Arrays and Fragments among the children or in `action` are opened, so their items keep their places. A run of text, such as JSX `Step {n} of 3`, keeps its own order.
  - **Focus at open** on a `start` footer is now the first action shown, usually the primary, as on `end` and `full`.
  - **The DOM order changes** on `start` footers: the actions come in the order they're shown, and `action` after them.
  - **Drawn like a row that isn't reversed:** a `justify-*` class in the footer's `className` packs the actions to the side it names, and a row too wide for the dialog overflows at the right. A component of your own that renders several actions is one child, so its actions are drawn in the order it renders them, no longer reversed.
  - Changing `align` while the dialog is open moves the actions, so a focused action keeps focus and a checked checkbox in `action` stays checked.

  `end`, `full` and the default render the same DOM and server markup as before. Props, types and names are unchanged.

  **If you upgrade:**

  - In a dialog whose primary action can't be undone, such as deleting something, open on the safer action: pass `onOpenAutoFocus` to `DialogBody` or `AlertDialogContent`, call `event.preventDefault()`, and focus it.
  - Update tests and CSS that rely on the order of a `start` footer's actions, such as `:first-child` selectors.
  - Check a `start` footer that passes a `justify-*` class, or a component that renders several actions, where they're now drawn.

  The Dialog and AlertDialog docs (EN/MS) say how `start` orders its actions, and the AlertDialog docs show how to open a destructive dialog on its safer action.

- 2ad3972: Lists, menus, popovers, tooltips and toasts now show above an open dialog.

  - **Inside a `Dialog` or `AlertDialog`** (#573), a `Select`, `Dropdown`, `Popover`, `Tooltip`, `DatePicker` or `DateRangePicker` opened behind the dialog, where nobody could see its options or press them. Each now opens above the dialog it's in. A dialog opened from a popover still covers the popover, and outside a dialog nothing changes.
  - **Toasts** (#571) sat under the dialog's overlay, so a press on a toast's close button closed the dialog instead, with anything typed in it. A toast now shows above the dialog and closes on its own. On a short screen it can cover the dialog's buttons until it closes.
  - **Your own `z-*`** in `className` still wins. In `SelectContent` and `DropdownContent` it now always does; before, `z-10`, for example, didn't.

  If you raised one of these yourself to get it above a dialog, you can take that `z-*` out. If your app has a layer of its own that must cover toasts, it now needs a level above `z-[1100]`.

- 6e3979f: Screen readers now announce what the date pickers' calendars and the Navbar's mobile menu are for. The dialogs they open in had no name, and axe flagged each one (`aria-dialog-name`). DateRangePicker's From and To dialogs couldn't be told apart.

  - **New `calendarLabel` prop** on `DatePicker`, defaulting to "Choose date". It names the dialog the calendar opens in: the Dialog below `lg:` and the Popover from `lg:` up. Screen readers announce it; it isn't shown. Set it in your site's language, for example `calendarLabel="Pilih tarikh"`.
  - **New `fromCalendarLabel` and `toCalendarLabel` props** on `DateRangePicker`, defaulting to "Choose start date" and "Choose end date". `fromCalendarLabel` names the From calendar's Dialog and Popover, and `toCalendarLabel` the To calendar's. For example, `fromCalendarLabel="Pilih tarikh mula"` and `toCalendarLabel="Pilih tarikh akhir"`. `fromLabel` / `toLabel` still change only the triggers' "From:" / "To:" prefixes, not these names.
  - **The new props don't follow `locale`.** Under `locale="ms"` the dialogs are named "Choose date", "Choose start date" and "Choose end date" until you pass Malay text, as the year buttons are named "Go to the Previous Year" / "Go to the Next Year" until you pass `previousYearLabel` / `nextYearLabel`.
  - **The pickers' `aria-label`, `aria-labelledby` and `aria-describedby` are unchanged.** They still reach every trigger and nothing in an open calendar or dialog, so a dialog isn't named after its picker's label. The triggers still have no default name.
  - **Why the dialogs have a default.** ADR-0011 rejected "Choose date" as a default for the triggers: a trigger shows its date, which a default `aria-label` would replace, and a default would hide a picker you forgot to label. Neither reason applies to a dialog with no visible title, so the dialogs get English defaults you can replace, as other built-in names do (ADR-0008).
  - **The Navbar's mobile menu is named after its toggle.** Below `xl:`, NavbarAction's toggle opens the menu in a panel that screen readers announce as a dialog. The panel now takes its name from the toggle, so it is "Menu" by default, and an `aria-label` or `aria-labelledby` on NavbarAction renames the toggle and the panel at once, for example `aria-label="Navigasi"`. There is no new prop. If the panel can't find the toggle, as when the Navbar's context comes from an older copy of the library, it is still named "Menu".
    - The toggle keeps its name, `aria-expanded` and `aria-controls`, and NavbarMenu's `aria-label` / `aria-labelledby` still name only its `<nav>` ("Main"). Focus and the Tab order in the menu don't change.
    - The toggle now always has an `id`. It is generated, and an `id` you pass to NavbarAction replaces it. In the server-rendered HTML, this change only adds that `id`.

  Nothing changes visually.

  The docs (EN/MS) document `calendarLabel`, `fromCalendarLabel` and `toCalendarLabel` and say that they don't follow `locale`, say that the pickers' triggers have no default name, and give the name of the Navbar's mobile menu panel and how NavbarAction's `aria-label` or `aria-labelledby` renames it.

- 3466600: Closing a Dialog or an AlertDialog returns focus to what opened it. With several DialogTriggers, focus went to whichever mounted last, and the page could scroll there. With none, or once the opener had gone, focus dropped to `<body>`.

  - **Several triggers:** focus returns to the one pressed.
  - **A dialog you open by setting `open`:** focus returns to what had focus when it opened, such as the button that set `open`. If a Dropdown item opened it, focus returns to the Dropdown's trigger.
  - **An opener that has gone,** as when the dialog deletes its row: focus moves to the next control, else the last one before it.
  - **Focus moves without scrolling the page.**
  - **Your `onCloseAutoFocus` wins.** If it moves focus or calls `preventDefault()`, the dialog leaves focus alone. Before, a dialog moved focus to its trigger unless you called `preventDefault()`.
  - **A press on the overlay that leaves the dialog open,** with `dismissible={false}` or with the right mouse button, no longer drops focus to `<body>`.

  No props or types change. If your tests or code expect focus on `<body>`, or on the last trigger, after a dialog closes, update them.

  The docs (EN/MS) say where focus goes and how to send it elsewhere.

- ba3756f: When one Dialog or AlertDialog opens another as it closes, closing the last one returns focus to the control that started the flow. Before, focus dropped to `<body>`.

  - **Any number of steps,** a "Back" button included, whether you close each step's dialog or stop rendering it.
  - **From a popover of your own,** such as Radix's: if it closes as the dialog opens, focus returns to the popover's trigger.
  - **If the control that started the flow has gone,** focus moves to the next control, else the last one before it.
  - **Nested dialogs** return focus as before, and your `onCloseAutoFocus` still wins.

  No props or types change.

  The docs (EN/MS) say where focus goes.

- ce3c779: A long `Dialog` now keeps its header, footer and close button in view while its content scrolls between them, as the design guideline says (#569). They used to scroll away.

  - **Short screens:** when they'd leave the content less than 100px, as at 400% zoom, the footer scrolls with the content. If that isn't enough, the header and the close button do too.
  - **Line:** a header or footer without `border` shows a line while content passes under it.
  - **Keyboard:** Tab and Shift+Tab never leave the focused control behind the header or footer.
  - **Focus at open:** when the first control is behind the footer, focus goes to the dialog itself. When it's in the footer, which is now in view, it takes focus.

  `full.css` in `@amerfathullah/myds-style` carries the new classes.

  A dialog that fits, and every `AlertDialog`, look and work as before. Check these in your own long dialogs:

  - **A header or footer inside a wrapper**, such as a `<form>` around the whole dialog, still scrolls with the content. To keep them in view, put them straight inside `DialogBody`, put the form inside `DialogContent`, and give the submit button `form="<the form's id>"`.
  - **One that should scroll with the content** needs `className="static"`. The close button goes with the header.
  - **A see-through background, or an image, on `DialogBody`** shows the content through the header and footer. Give them a solid background of their own.

- 61e0580: The Dialog and AlertDialog pages (EN/MS) now say that the title is what names a dialog for screen readers, and what to do when the design shows no title. The Carousel page's dialog, in its preview and code samples, and the AlertDialog story's `default` and `info` dialogs opened with no name. Now each has a title.
- 5808095: The docs' Radio and Accordion pages (EN/MS) now say that `disabled={false}` on a RadioButton or AccordionTrigger doesn't enable what its parent disables, and the Callout pages that an `onClick` on CalloutClose runs before the callout is dismissed.
- 21c632d: Fields now have a border you can see: 5.28:1 against the page in light and 3.36:1 in dark, where it was 1.27:1 and 1.19:1 (#582). An empty field with no placeholder or icon had nothing else to show that it was there.

  - **At rest the border is `bg-black-500`**, where it was `otl-gray-200`, on Input, TextArea, DateField, TimeField, InputOTP's slots, SearchBar, Select's `outline` trigger, and DatePicker's and DateRangePicker's triggers. ThemeSwitch's `as="select"` is an `outline` Select, so it changes too. An InputAddon's divider follows its Input's border.
  - **Hovered, it's `bg-black-700`**, where it was `otl-gray-300`, on the ones that already had a hover border: SearchBar, Select, DatePicker and DateRangePicker. That's 10.44:1 in light and 11.99:1 in dark.
  - **An invalid field's border is `bg-danger-600`**, where it was `otl-danger-300`, 4.83:1 in light and 6.40:1 in dark. In light it differs from a valid field's by hue alone, so keep showing an error message too. An invalid Input shows one red line around its editable field, where it showed a red line inside a grey one, and keeps its size. The border around its addons stays grey.
  - **Disabled fields look as before,** valid or invalid. So do focused valid ones, a `ghost` Select, and every `default-outline` Button that isn't a picker's trigger.
  - **If your `className` sets a border colour,** check it. On TextArea, DateField, TimeField, SearchBar and Select's trigger, a colour such as `border-danger-600` had no effect, and now shows while the field is at rest. On SearchBar and Select the hovered border is still the library's unless you add a `hover:` colour. On Input, where a colour already applied to the wrapper, the addons' dividers now take it too. While one of these fields, or an Input, is disabled, its faint border now wins over your colour, `border-transparent` included, as a disabled Select's did already; to keep yours there, mark it important, such as `border-transparent!`. On InputOTP, a `className` still doesn't recolour the slots. A border class you added only to make a field easier to see can go.
  - **This departs from the design guideline,** whose images draw a fainter outline. DESIGN.md records it as a Divergence, and the guideline's Search bar and Password input pages (EN/MS) name the new colours.

  `full.css` in `@amerfathullah/myds-style` gains `border-inherit`, `[&:not(:first-child)]:border-l-inherit`, `[&:not(:last-child)]:border-r-inherit`, `aria-invalid:border-bg-danger-600`, `aria-invalid:focus:border-bg-danger-600`, `aria-invalid:disabled:border-otl-danger-300`, `disabled:aria-invalid:border-otl-danger-300`, `aria-invalid:enabled:not-focus:shadow-[0_0_0_1px_var(--color-bg-danger-600)]`, `not-forced-colors:aria-invalid:enabled:not-focus:data-[has-prepend=false]:rounded-l-[7px]`, `not-forced-colors:aria-invalid:enabled:not-focus:data-[has-append=false]:rounded-r-[7px]`, `[&:has(+div>input[data-has-prepend][aria-invalid=true]:enabled)]:border-r-bg-danger-600`, `[div:has(>input[data-has-prepend][aria-invalid=true]:enabled)+&]:border-l-bg-danger-600`, `has-[input:disabled]:border-otl-gray-200`, `has-[input:disabled]:hover:border-otl-gray-300`, `has-[input[aria-invalid=true]]:border-bg-danger-600`, `has-[input[aria-invalid=true]:disabled]:border-otl-danger-300`, `has-[>div>div>input[data-has-prepend]:disabled]:border-otl-gray-200`, `group-has-[>div>input[data-input-otp]:disabled]/input-otp:border-otl-gray-200`, `group-has-[>div>input[data-input-otp][aria-invalid=true]]/input-otp:border-bg-danger-600` and `group-has-[>div>input[data-input-otp][aria-invalid=true]:disabled]/input-otp:border-otl-danger-300`. It loses `[&:not(:first-child)]:border-l-otl-gray-200`, `[&:not(:last-child)]:border-r-otl-gray-200`, `aria-invalid:border-otl-danger-300`, `has-[input[aria-invalid=true]]:border-otl-danger-300` and `group-has-[>div>input[data-input-otp][aria-invalid=true]]/input-otp:border-otl-danger-300`.

- 7dfcd6d: The docs' DateField and TimeField pages (EN/MS) now say that a disabled `<fieldset>` around the field disables it too, and DateField and TimeField each gain a Storybook story of the field in a disabled fieldset.
- 3de9527: A focused control at the edge of a box that clips its overflow now shows its whole ring, and its whole outline under forced colours:

  - **Navbar's mobile menu.** Below `xl:`, an open dropdown's items ran 12px past the dropdown to the list's scrolling edge, which cut off the right side of their links' rings, and their hover fill ran to the list's border. They now end where the top-level items do, 12px inside it. Their indent and text don't move, and the desktop menu is unchanged. The dropdown item is `w-auto` below `xl:`, so a `w-*` in your own `className` still wins.
  - **Calendar's year view, and so DatePicker's and DateRangePicker's.** The years in the first and third columns lost their left or right side to the year grid's scroll box, and a year the keyboard scrolled to its top or bottom lost that side. The scroll box now keeps 4px clear on each side of the grid (`-mx-1 px-1`), without moving it, and the year buttons are `scroll-my-1`. At rest, the only change is that the selected year's shadow shows when it's in the first column.
  - **DataTable docs.** A link, button or other focusable control at the start of a cell loses the left side of its ring in the first column, in a widenable column that isn't widened, and after a left-pinned column. The Pinned Columns section (EN/MS) now gives such a column a 4px inset, `meta: { className: { cell: "pl-1", header: "pl-1" } }`, and the `ColumnDef` props table and the type's own documentation describe `meta.className`. DataTable's classes are unchanged.

  `full.css` in `@amerfathullah/myds-style` gains `scroll-my-1`, and `pl-1`, so the docs' inset works without Tailwind too.

- ee02243: Button and the other controls you don't type into now show their focus ring on keyboard focus only, so a mouse click or a tap on one shows no ring. A primary or danger Button kept its 2px ring and `fr-gap` band after a click, until focus moved on, which looked like a stuck state.

  - **Which controls.** Button, and everything that renders it or reuses its classes, such as Pagination, the DatePicker and DateRangePicker triggers and the Calendar's buttons and days; Checkbox, DataTable's included; the Switch's track; TabsTrigger; SelectTrigger; the Masthead's trigger; and the CookieBanner's close cross. Each now draws its ring, and its `fr-gap` band where it has one, behind `focus-visible:`, or `peer-focus-visible:` on the Switch.
  - **Forced colours.** A click still outlines these controls, as it does a Link, because the style package's base rule outlines every focused element there. Only the Switch's track, which draws the outline for its hidden checkbox, now outlines on keyboard focus only.
  - **Script focus.** Focus a component moves with `focus()`, such as a Dialog focusing its first control as it opens, rings unless the last focus came from the mouse: a Dialog opened by a click focuses its first control with no ring, and one opened by Enter rings it.
  - **Tabs.** A click on a TabsTrigger focuses it without the ring, where Radix's own focus on press drew it. The arrow keys after a click ring the next trigger. An `onMouseDown` you pass is still called once per press, and one that calls `preventDefault()` still keeps focus where it was.
  - **Unchanged.** Controls you type into, such as Input, TextArea, DateField, TimeField, SearchBar and Input OTP, still ring on any focus, as browsers show their own focus indicator there. The SkipLink still shows its ring whenever it shows, including after a CookieBanner closed by a click moves focus to it. Keyboard focus looks the same as before on every control.

  **If you set focus styles on these yourself:** put them behind `focus-visible:`, or `peer-focus-visible:` on ToggleThumb. A `focus:` class no longer overrides the component's ring, because `clx` doesn't merge `focus:` with `focus-visible:` and Tailwind emits `focus-visible:` rules after `focus:` ones:

  ```diff
  - <Button className="focus:ring-0" />
  + <Button className="focus-visible:ring-0" />
  ```

  `full.css` in `@amerfathullah/myds-style` carries the new classes. The docs (EN/MS) say a mouse click or a tap doesn't show the focus ring on Button, Pagination, Radio, Switch and Tabs, and the Toggle docs advise `peer-focus-visible:`.

- 7b427c3: The docs and standard sites and Storybook now take the scroll, focus and underline rules from `@amerfathullah/myds-style`. Storybook drops its own copies of them, the box-sizing pair included, so stories render as an app on the Tailwind import does. The docs and standard sites set `html { scroll-padding-top: 0 }`, so a Fumadocs heading still lands 112px from the top (its `scroll-m-28`) rather than 177px. They also drop their own unconditional smooth scrolling, so they scroll smoothly only when the user hasn't asked for reduced motion.
- a9fb290: The ThemeSwitch, Tooltip and Footer develop pages in Malay now caption their Anatomy code block "Anatomi", as the other Malay component pages do. ThemeSwitch's was captioned "Pelaksanaan", because its fence set `title` twice and the last one won; Tooltip's and Footer's were left in English as "Anatomy". The Malay AlertDialog, AnnounceBar, Breadcrumb and Button pages no longer repeat `title="Anatomi"` on that fence; their captions don't change.
- b9b03c8: The Masthead is now a page region named by its `MastheadTitle`, with no props to pass. It rendered a `<div>` with no role, so in the page frame its title and explainer sat outside every landmark: screen reader users who move by landmark skipped them, and an axe run over a whole page reported them under its `region` rule.

  - **The name is the title's own text,** in your page's language. `Masthead` renders `role="region"` with `aria-labelledby` pointing at the title's `id`: yours, or a unique one the title makes.
  - **Your props win.** An `aria-label` or `aria-labelledby` on `Masthead` replaces the title as the name. Either one now makes it a region by itself. `role="none"` opts out, and with any role but `region` the title doesn't name it.
  - **Without a title or a name of your own,** the Masthead has no role, as before. A title with no children counts as none.
  - **On a server-rendered page,** the title names the region once the page has hydrated. To have it in the server's HTML too, pass `role="region"` and `aria-labelledby` to `Masthead`, pointing at an `id` on `MastheadTitle`. If you already do, nothing changes.

  **If you upgrade:**

  - **Tests that count regions** find one more on a page with a Masthead.
  - **`MastheadTitle` always renders an `id` now,** which can change snapshots.
  - **If you wrapped the Masthead in a named `<section>`,** you now have two nested regions. Move the label onto `Masthead` and drop the wrapper.
  - **Two Mastheads with the same title on one page** fail axe's `landmark-unique`. Give one of them an `aria-label`.

  The docs (EN/MS) and the Masthead story describe the default, how to rename it or opt out, and what server-rendered HTML holds. Their main examples no longer pass the props.

- 0836030: The docs site's own Masthead, on the home, community, icon and not-found pages, is now a page region named by its translated title, in the HTML the server sends too. It passes `role="region"` to `Masthead` and points `aria-labelledby` at its `MastheadTitle`'s `id`. The develop docs' Masthead page (EN/MS) shows the pattern, with "Portal Rasmi Kerajaan Malaysia" on the Malay page, and says to always name the region, because browsers don't expose a region with no name as a landmark. Masthead's props list `role`, `aria-labelledby` and `aria-label`, and MastheadTitle's list `id`.
- 4d9f843: MastheadTrigger is now named by the text it shows, such as "Kenal pasti begini". Before, screen readers announced every trigger as "Toggle masthead", in English, whatever it showed, and speech-input users couldn't activate it by saying its text (WCAG 2.5.3, Label in Name).

  - **Children name the trigger, at every width.** Below `sm:` the trigger still shows only its chevron. Its text is now visually hidden there (`max-sm:sr-only`) instead of `display: none`, so it names the trigger below `sm:` too.
  - **"Toggle masthead" is the default only with no children.** A trigger with no children, or with `null`, `false` or `""`, is still named "Toggle masthead". An `aria-label` still replaces the name, with or without children, for example `<MastheadTrigger aria-label="Kenal pasti begini" />`.
  - **Nothing else changes.** Opening the masthead still sets `aria-expanded`, and the name stays the same. Nothing changes visually: the trigger keeps its size at every width, and its text stays on one line beside a long title.

  **If you upgrade:**

  - **Tests that find the trigger by "Toggle masthead"** must find it by its text, for example `getByRole("button", { name: "Kenal pasti begini" })`.
  - **An `aria-label` that only repeats the trigger's text** can be removed.
  - **Children with no text,** such as an icon alone, need an `aria-label`.

  `full.css` in `@amerfathullah/myds-style` gains `max-sm:sr-only` and no longer carries `sm:block`, which nothing else in the library used.

  The docs (EN/MS) no longer pass an `aria-label` that repeats the trigger's text. They say the trigger's text names it below `sm:` too, that "Toggle masthead" applies only with no children, and how to rename it, with a Malay example.

- d31ba32: The Navbar page's Anatomy (EN/MS) shows `NavbarAction`, in place of a name the package doesn't export.
- 626d987: An `id` you pass `Navbar` now reaches its `<header>` without breaking the mobile menu (#216). The mobile menu finds the header by its id, to open below it. Navbar gave the header a generated id, and yours replaced it, so the menu found no header. Below `xl:` (1280px), it then opened in the top-left corner, only as wide as its content and with no overlay, and the sticky header covered its first item: a tap there landed on the header, and keyboard focus there was hidden behind it.

  - **The menu follows your `id`.** A non-empty `id` you pass `Navbar` stays on the `<header>`, as before, and the mobile menu now finds the header by it. The menu opens below the header, at its full width, over its overlay, as it does with no `id`. Adding or removing the `id` on a mounted Navbar keeps the menu there.
  - **An empty or undefined `id` counts as none.** With `id={undefined}` or `id=""`, the `<header>` now gets the generated id. Before, it had no id, or an empty one.

  The generated id comes from React's `useId()`, so don't rely on its format. Server-rendered HTML doesn't change with no `id` or with a non-empty one. The props, types and classes don't change.

  The docs (EN/MS) list `id` on `Navbar`.

- ef48a3a: NavbarMenu now renders its children once: in the menu bar's list while the Navbar's mobile menu is closed, and in the mobile menu while it's open. Before, it rendered them twice while the mobile menu was open: once in the menu bar's list, which is hidden below `xl:` (1280px), and again in the mobile menu.

  - **Ids no longer repeat.** An `id` you give a menu child is on one element. Before, it was on two while the mobile menu was open, and `document.getElementById` found the hidden copy.
  - **A ref holds the mounted element.** A ref on a menu child holds the element in the menu bar's list at load and after the mobile menu closes, and the element in the mobile menu while it's open. Before, it was `null` once the mobile menu closed, although the menu bar's element was still on the page.
  - **The mobile menu closes when the window widens to `xl:`.** From `xl:` up the menu bar's list shows and the toggle hides, so a mobile menu left open as the window widened stayed open where nobody could see it, and its scroll lock stopped the page scrolling until a click on the page closed it. Now it closes, the page scrolls, and the toggle's `aria-expanded` is `"false"` again.

  **If you upgrade:** below `xl:`, the menu's children now mount again each time the mobile menu opens or closes, so their effects run, and their state resets, each time. Before, they mounted again only when it opened. Keep state that must last above `NavbarMenu`. From `xl:` up the toggle is hidden by default, so the mobile menu doesn't open and nothing mounts again. If your own classes show the toggle from `xl:` up, pressing it there no longer opens the mobile menu: the menu closes as soon as it opens, and the menu bar's children mount again on each press.

  The props, types, classes and server-rendered HTML don't change.

  The docs (EN/MS) say that NavbarMenu renders its children once, and that they mount again each time the mobile menu opens or closes.

- 1e26a74: The Navbar's mobile menu, below `xl:` (1280px), now manages focus as the library's Dialog does, and its toggle says whether the menu is open. Keyboard and screen-reader users could start partway down the menu, never reach the toggle while the menu was open, and lose their place when it closed.

  - **The toggle is named "Menu", open or closed.** NavbarAction's toggle was named "Open navigation menu" while the menu was closed and "Close navigation menu" while it was open, and that name was its only sign of the menu's state. It now has `aria-expanded`, `"false"` or `"true"`, and, while the menu is open, `aria-controls` naming the menu. An `aria-label` on NavbarAction still renames it, for example `aria-label="Navigasi"`, and screen readers now still hear whether the menu is open.
  - **Opening the menu focuses its first item.** Enter, Space, a click or a tap on the toggle focuses the menu's first item, whatever kind of control it is. Before, focus skipped the menu's links and landed on its first other control, such as a NavbarMenuDropdown's trigger. In a menu of links only, it landed on the menu's panel, which has no width, so no focus showed.
  - **Tab and Shift+Tab cycle through the menu's items and the toggle.** Before, they looped through the items and never reached the toggle. An open dropdown's links are in the cycle: with a dropdown open last in the menu, Tab skipped its last link. The header's other controls and the page stay out of the cycle while the menu is open, as before.
  - **Closing the menu leaves focus on the toggle.** Escape, a press on the overlay and the toggle each close the menu and leave focus on the toggle. Before, focus fell to `<body>`, so the next Tab started again at the top of the page. With a dropdown open, the first Escape still closes only the dropdown. A press on a control elsewhere on the page still closes the menu and leaves focus on that control.
  - **A press in the menu's padding leaves focus where it was.** Before, it moved focus to the menu's panel.

  **If you upgrade:** update tests that select the toggle by its old names, such as `getByRole("button", { name: "Open navigation menu" })`. Select it by the name "Menu", and read whether the menu is open from `aria-expanded`.

  NavbarAction's props don't change. Its `onClick` is still called, with no arguments, on every press of the toggle, and not when the menu closes in another way. The server-rendered HTML changes only in the toggle's `aria-label` and its new `aria-expanded="false"`. From `xl:` up, nothing changes.

  The docs (EN/MS) give the toggle's new name, say that screen readers hear whether the menu is open even after an `aria-label` renames it, and describe the menu's keyboard use.

- 1afef8a: NavbarMenuItem with `asChild` now renders your element through Link, as `<Link asChild>` does. Before, the element got a stray `underline` attribute and none of Link's classes. `<NavbarMenuItem asChild href="#x"><a href="#x">About</a></NavbarMenuItem>` rendered `<a href="#x" underline="none" class="w-full">`. HTML doesn't define an `underline` attribute, and React logged no warning. A router link, such as Next.js `Link`, received an `underline` prop it doesn't know and passed it on to its `<a>`.

  The same item now renders `<a href="#x" class="transition-colors box-decoration-clone focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-fr-primary no-underline text-inherit decoration-inherit w-full truncate px-2.5 py-1.5 rounded-md" target="_self">`, the same element an item without `asChild` renders.

  - **No `underline`.** Your element gets no `underline` attribute, and a router link gets no `underline` prop.
  - **Link's classes.** Your element now gets the same classes as an item without `asChild`, followed by any classes of its own, so it looks and focuses like the other items.
  - **`target="_self"`.** Your element gets `target="_self"`, unless it sets its own `target`. Next.js `Link` keeps client-side navigation, because Next.js handles a `_self` link as a plain click.
  - **Your element's own props still win.** Its own `href` and `target` beat the item's, and an element with no `href` takes the item's.

  **If you set a colour on the element:** it now carries `text-inherit`, as it already does under `<Link asChild>`. A colour class on it, such as `text-gray-700` or an arbitrary colour, may now lose to `text-inherit`, since Link doesn't merge classes and the stylesheet's order decides. Put the colour on a `<span>` inside the element instead. The element also carries `transition-colors`, as the other items do, including under reduced motion.

  **If you put MYDS `<Link asChild>` between the item and your router link,** as a workaround, remove it. The item now does what the workaround did. Left in, it underlines the link: Link underlines by default, and the item no longer passes it `underline="none"`. To keep it, pass it `underline="none"` yourself.

  The props types don't change, and an item without `asChild` renders as before.

  The docs (EN/MS) now document `asChild` in the `NavbarMenuItem` props table.

- a47cd61: You can now rename the Navbar menu's `<nav>` landmark in your site's language. Screen readers announced it as "Main", in English, and no prop changed it.

  - **New `aria-label` and `aria-labelledby` props** on `NavbarMenu`. They name its `<nav>`, for example `<NavbarMenu aria-label="Utama">`. Without them it is still named "Main", which is now NavbarMenu's own documented default. Before, NavbarMenu dropped both props. It passes only these two to its `<nav>`, and an `aria-label` on `Navbar` still goes to its `<header>`.

  Nothing changes visually: the same elements, classes and icons render.

  The docs (EN/MS) give the default names of the Navbar menu's `<nav>` ("Main"), the Navbar menu toggle ("Menu"), the mobile menu's panel (also "Menu", which it takes from the toggle), the Masthead trigger ("Toggle masthead", only when it has no children; otherwise its text names it) and the Breadcrumb's `<nav>` ("breadcrumb"), and show how to rename each one with an `aria-label`.

- b47ddb6: The Navbar's mobile menu, below `xl:` (1280px), now opens inside NavbarMenu's `<nav>`, so its links are in the page's navigation landmark (#316). Before, the menu's panel was at the end of `<body>`. Its links were in no landmark, and screen readers listed a "Main" navigation landmark with nothing in it.

  - **The menu's links are in "Main".** So are an open dropdown's. An `aria-label` or `aria-labelledby` on NavbarMenu names the landmark that holds them. The menu's panel is still a dialog named after the toggle.
  - **No empty landmark while the menu is closed.** Below `xl:`, the `<nav>` is hidden until the menu opens. People who move by landmark find it once they open the menu with the toggle, which stays in the `<header>`.

  **If you upgrade:** the panel is no longer a child of `<body>`. Update CSS or tests that look for it there, such as `body > [data-radix-popper-content-wrapper]`. Check CSS and tests that match descendants of `header` or `nav` too, such as `nav a`: below `xl:` they now match the open menu as well. The panel also inherits text styles you set on the Navbar, and shares the header's layer (`z-50`), where it had its own (`z-40`), so the header's thin shadow no longer falls on the top of the menu's list.

  If your `classNameNavDesktop` shows the menu bar's list below `xl:`, it no longer shows there while the mobile menu is closed, as the `<nav>` around it is hidden.

  The menu's position, size, scrolling and keyboard use don't change, and from `xl:` up nothing changes. The server-rendered HTML changes only in the `<nav>`'s new `max-xl:invisible` class. The props, types and exports don't change. `full.css` in `@amerfathullah/myds-style` gains `max-xl:invisible`.

  The docs (EN/MS) say that the mobile menu opens inside the `<nav>`, and that the `<nav>` is hidden while the menu is closed.

- 7baa1a2: The docs site and Storybook load nothing from upstream's CloudFront bucket any more (ADR-0006).

  - **Develop docs.** The Navbar and Login pages (EN/MS) show the logo from `/common/logo.svg`, which the docs site serves, in their live previews; the Login page's preview renders `templates/login.tsx`. Their Code tabs use the same path, as a placeholder for your own logo.
  - **No custom image loader.** `next/image` no longer goes through one: image optimisation is off, so it still serves each image from `public/` exactly as committed, and the config no longer names the bucket as a remote image host.
  - **No `s3()`.** Every file it pointed at is in `public/`, so the guideline's demo videos name their `/design/` file directly, and Markdown images keep the path they're written with.
  - **Storybook.** The Navbar story's logo and the Article and Landing Page stories' illustration come from Storybook's own static files, under `/common/`.

  A new `upstream bucket` workflow fails any push in which a file outside the ADRs and CHANGELOGs names the bucket's host.

- 09a9ad2: `PaginationPrevious` and `PaginationNext` with `asChild` now change the page, and are disabled on the first and last page, as they are without `asChild`. Before, your element got neither. A button child did nothing when clicked and stayed enabled on every page. A link child followed its own `href`, with no disabled state on the first or last page.

  - **The page change.** A click on your element calls `onPageChange` with `page - 1` or `page + 1`. Your element's own `onClick` runs first, and calling `event.preventDefault()` in it keeps the page. On the other pages, a link both calls `onPageChange` and follows its `href`.
  - **The disabled state.** On the first page for `PaginationPrevious`, or the last for `PaginationNext`, a `<button>`, or a MYDS `Button` that isn't itself `asChild`, gets `disabled`. Any other element, such as a link or a router's `Link`, gets `aria-disabled="true"`, and its click is prevented, so it doesn't navigate. A `disabled` or `aria-disabled` you pass the part, or set on your element, wins.
  - **No name or classes.** `asChild` still adds no name, and adds no classes.

  With or without `asChild`:

  - **Your `onClick` runs, then the page changes.** An `onClick` you pass `PaginationPrevious` or `PaginationNext` now runs before the page change, instead of replacing it. Call `event.preventDefault()` in it to stay on the page.
  - **No pages.** `PaginationNext` is now disabled when there are no pages, such as with `count={0}`. Before, it was enabled and did nothing.

  The props types don't change.

  **If you upgrade:**

  - An `onClick` on `PaginationPrevious` or `PaginationNext` that calls `onPageChange` itself now runs alongside the built-in page change, so `onPageChange` is called twice, and a functional updater such as `(p) => p - 1` moves two pages. Remove that `onClick`, or call `event.preventDefault()` in it to keep only your own.
  - A disabled link is only `aria-disabled`, with its click prevented. Middle-click, "open in new tab" and "copy link" still use its `href`, so on the first and last page, point the `href` somewhere sensible, such as the current page, or leave it out.

  The docs (EN/MS) say what `asChild` keeps and that it adds no name or classes, and show an `asChild` example. Their manual-assembly example no longer passes `PaginationPrevious` and `PaginationNext` an `onClick`, which would now change the page twice.

- 6751e1e: The develop Pagination page's first Code tab (EN/MS) now shows and copies its import. The import sat on the code fence's opening line, where it was read as the fence's meta, so the tab showed only the `<AutoPagination />` JSX and its copy button left the import out. It is now the first line of the snippet, as in the page's other Code tabs.
- fbfd2e0: Pagination's current page can now be seen in both themes. It was set apart only by a fill at 1.10:1 against the page in light and 1.19:1 in dark, and in dark a hovered page had the same fill.

  - **The current page now has a 1px `bg-black-700` border and a `txt-black-900` number.** The border contrasts at least 9.5:1 with the page and the fill in both themes, and stays while the page is hovered. The fill stays too.
  - **Everything else looks the same as before:** the button's size, the other page numbers, Previous and Next, focus rings and forced colours.
  - **To recolour the border or the number,** pass PaginationNumber a `className` such as `border-danger-600 text-txt-danger` on the current page. `border-transparent` hides the border in normal colours, and forced colours still paint it. If your `className` already sets a fill, the current page now has the border around it.
  - **This departs from the design guideline,** whose Pagination images draw no border on the current page. DESIGN.md records it as a Divergence. The develop docs (EN/MS) say the current page keeps its border and fill whatever its `aria-current`.

  `full.css` in `@amerfathullah/myds-style` gains `border-bg-black-700`, and loses nothing.

- 65815bd: Pagination's current page button now carries `aria-current="page"`, so screen readers announce which page is current. Before, it differed from the other page buttons only by its `bg-washed-active` fill, which in light barely stands out from its surface, and was announced like every other page.

  - **AutoPagination** marks its current page with `type="default"`, with no new prop. `type="simple"` and `type="full"` render no page buttons and are unchanged.
  - **PaginationNumber.** The one whose `number` is the `Pagination`'s `page` renders `aria-current="page"`. The others render no `aria-current` attribute.
  - **Your `aria-current` wins.** An `aria-current` you pass `PaginationNumber`, such as `"step"` or `false`, replaces the default, and `aria-current={undefined}` removes it. The fill still follows the current page, whatever `aria-current` says.
  - **Nothing else changes.** Nothing changes visually, the current page's button stays enabled, and the accessible names are unchanged: "page N", your `pageLabel`, or your `aria-label`.

  **If you upgrade:** if you added "current" to `pageLabel`, or to a `PaginationNumber`'s `aria-label`, so screen readers would announce the current page, remove it. Screen readers now announce it from `aria-current`, so they would say it twice.

  The docs (EN/MS) say the current page's button carries `aria-current="page"` and that an `aria-current` on `PaginationNumber` replaces it.

- be02fd4: Pagination's built-in accessible names keep their English defaults, and you can now rename each one in your site's language.

  - **New label props on `AutoPagination`:** `previousLabel`, `nextLabel`, `pageLabel` and `ellipsisLabel` name the previous, next and page buttons and the ellipses it renders. With `type="default"`, `previousLabel` and `nextLabel` name the icon-only buttons and default to "previous page" and "next page". With `type="simple"` or `type="full"`, they are the buttons' visible text and default to "Previous" and "Next". `pageLabel` takes a page number and defaults to `` (page) => `page ${page}` ``, and `ellipsisLabel` defaults to "More pages". For example, `previousLabel="Halaman sebelumnya"` and ``pageLabel={(n) => `Halaman ${n}`}``. None of them reaches the DOM, and every other prop still goes to the `<nav>`. A node you pass as `previous` or `next` renders as before.
  - **`aria-label` now renames the parts you render:** `PaginationPrevious`, `PaginationNext` and `PaginationNumber` overwrote an `aria-label` you passed with "previous page", "next page" and "page N". Now yours replaces the default, for example `aria-label="Halaman 3"`.
  - **Children now name `PaginationPrevious` and `PaginationNext`:** with children, they get no default name, so a button showing "Sebelumnya" is named "Sebelumnya". Children with no text, such as an icon alone, need an `aria-label`. So AutoPagination's `simple` and `full` buttons are now named "Previous" and "Next", their visible text, not "previous page" and "next page".
  - **The ellipsis is now announced:** `PaginationEllipsis`'s "More pages" sat inside `aria-hidden`, so screen readers skipped it. Now only its icon is hidden, and its children replace the text, for example `<PaginationEllipsis>Lebih banyak halaman</PaginationEllipsis>`.

  Nothing changes visually: the same elements, classes and icons render.

  The docs (EN/MS) document the default names, the new props and how to replace each name.

- b524c9a: The docs' Pagination pages (EN/MS) now say that an `onClick` on PaginationNumber runs before the page changes, as on PaginationPrevious and PaginationNext.
- eb4591b: The docs' Pagination pages (EN/MS) now say that PaginationContent wraps items that don't fit on one row, and how to keep them on one.
- 2f1dcbd: The 26 parts of Masthead, Navbar, DateField, TimeField, Spinner, Breadcrumb, Pagination, Radio and SearchBar that didn't forward their refs now do, so a ref on them works on React 18. That includes a ref a library attaches: react-hook-form's `register()` on a `DateField` now moves focus to it after a failed submit, and a `SearchBarSearchButton` inside a Radix trigger with `asChild`, such as `DialogTrigger` or `TooltipTrigger`, gets focus back when the dialog closes and anchors its tooltip. Before, React 18 dropped the ref: an object ref stayed `null` and a callback ref was never called. In development React warned "Function components cannot be given refs"; in production it said nothing. React 19 already passed the ref on, and still does.

  Each ref is the element the part renders, the one its props go on:

  - **Masthead:** `Masthead`'s is its `<div id="masthead">`, not the collapsible around it. `MastheadHeader`'s and `MastheadSection`'s are their `<div>`, `MastheadTitle`'s its `<p>`, `MastheadTrigger`'s its `<button>`, and `MastheadContent`'s its `<div>`.
  - **Navbar:** `Navbar`'s is its `<header>`, `NavbarLogo`'s its `<a>`, `NavbarMenuItem`'s its `<li>`, and `NavbarAction`'s the menu toggle's `<button>`, not the `<div>` around it.
  - **DateField and TimeField:** the `<input>`, not the frame around it, which `className` styles.
  - **Spinner:** its outer `<div>`. With `show={false}` it renders nothing, so the ref gets no element.
  - **BreadcrumbSeparator** and **PaginationEllipsis:** their `<li>` and `<span>`.
  - **Radio:** `RadioItem`'s is its `<div>`, `RadioLabel`'s its `<label>`, and `RadioHintText`'s its `<div>`.
  - **SearchBar:** `SearchBarInputContainer`'s, `SearchBarHint`'s and `SearchBarResults`' are their `<div>`, and `SearchBarSearchButton`'s and `SearchBarClearButton`'s their `<button>`. `SearchBarResultsList`'s, `SearchBarResultsGroup`'s and `SearchBarResultsItem`'s are cmdk's `role="listbox"`, `role="presentation"` and `role="option"` elements.

  Nothing else changes. The parts render the same markup, and their props types are the same. Each export's type is now a `ForwardRefExoticComponent` over those props, and code that assigns one to its old `FunctionComponent` type still compiles. `SearchBar` and `SearchBarInput`, which already forwarded their refs, are typed the same way now. Every SearchBar part has a `displayName`, so React's developer tools show its name.

  The docs (EN/MS) say each part forwards its `ref`, and which element it is where that isn't the obvious one.

- d0aed3a: Pressing a control that then goes, hides or turns off no longer drops focus to `<body>`.

  - **Pill:** when `onDismiss` removes the pill, at once or later, focus moves from its button to the next control, such as the next pill's button, else to the last one before it. If `onDismiss` moves focus itself, focus stays there.
  - **SearchBarClearButton:** after your `onClick`, focus moves to the bar's input, also when you always render the button. If your `onClick` moves focus itself or calls `preventDefault()`, it doesn't.
  - **PaginationPrevious and PaginationNext:** a press that reaches the first or last page leaves focus on the button. Until focus moves on, it's `aria-disabled="true"` instead of `disabled`, looks the same, and does nothing. This includes a `<button>` or a MYDS `Button` as an `asChild` child.
  - **DataTable:** "Clear selection" moves focus to the next control, such as the first row's radio, without selecting it.

  Focus moves without scrolling the page. No props or types change.

  **If you upgrade:**

  - Tests or styles that expect `disabled` on Previous or Next straight after a press on it should expect `aria-disabled="true"` until focus leaves it.
  - Style a `<button>` of your own, as an `asChild` child, for `aria-disabled` as well as `disabled`.

  The docs (EN/MS) say where focus goes.

- 5b65fd4: The docs' Radio pages (EN/MS) now say that a disabled `<fieldset>` around the Radio disables its items too, with their labels and hints dimmed, and that `disabled` on a RadioButton disables just that option, as on its RadioItem. They also say that RadioHintText is marked `aria-disabled` when its RadioButton is disabled, but not in a disabled fieldset. Radio gains two Storybook stories in a disabled fieldset, one light and one dark.
- dead670: `RadioHintText` now describes its radio instead of being part of its name. It renders a `<div>`, and the `RadioButton` in the same `RadioItem` points `aria-describedby` at it by itself, so you pass nothing to wire it. Before, the hint was a `<label>`, and every documented example gave it the same `htmlFor` as the item's `RadioLabel`, which made it a second label of the radio: screen readers announced an option as "Email We will send notifications to your registered email address." with no description, and the longer the hints, the slower the options were to tell apart.

  - **Name and description.** A radio is now named by its `RadioLabel` alone, and described by the text of the `RadioHintText`s in its `RadioItem`, in document order, which screen readers read after the name.
  - **`htmlFor` and `form` are deprecated.** They still compile, but do nothing and never reach the DOM. Leave them out; they're removed at the next major.
  - **Clicking the hint no longer selects the radio.** Clicking the `RadioLabel` still does.
  - **Your ids.** An `aria-describedby` you pass `RadioButton` follows the hints' ids, each id once, and `aria-describedby={undefined}` doesn't drop them. A radio with no hint gets no `aria-describedby`. An `id` you pass `RadioHintText` is rendered and referenced, or it generates one. Code that wired the hint by hand, with an `id` on the hint and the same id in the button's `aria-describedby`, still reads the hint once.
  - **Disabled options.** A hint in a disabled `RadioItem`, or in a disabled `Radio`, is marked `aria-disabled="true"`, as part of the inactive option, so accessibility checkers such as axe exempt its dimmed colour from contrast, as they did when it was a label of the disabled radio. An `aria-disabled` you pass the hint wins.
  - **Server rendering.** Server-rendered HTML doesn't carry the description; it arrives when the page hydrates, as the radios themselves work only after hydration.

  The generated ids come from React's `useId()`, so don't rely on their format; it differs between React 18 and 19. The hint keeps its classes at every size and when disabled.

  **If you upgrade:**

  - Retarget CSS or tests that select the hint as a `label`, or that expect its text in the radio's name.
  - The hint is now a block. Inside the documented `grid` wrapper it looks the same; where it sat inline beside its label, it now starts on its own line.
  - A ref typed `HTMLLabelElement` still compiles, but now receives the `<div>`.
  - Mixing a `RadioButton` from an older 2.x copy of the library with a newer `RadioHintText` loses the description.

  The docs (EN/MS) and the Radio story no longer pass `htmlFor` to `RadioHintText`. The previews on each develop page, and the stories on the Radio autodocs page, now generate their ids, so none repeats an id: before, every label on a page pointed at the first group's radio, and the radios in the other groups had no name. The Size sample's three groups get ids of their own, such as `email-small`. The Props sections describe `RadioItem` under `RadioItem`, and say `RadioHintText` takes a `div`'s props, describes its radio, doesn't select it when clicked and ignores the deprecated `htmlFor`. The story's usage comment names `RadioHintText`, not `RadioHelpText`, which doesn't exist.

- 840b161: The SearchBar page's controlled example works the same in its preview and its Code tabs, and is safe to copy (EN/MS).

  - **Clicks land.** The Code tabs closed the results whenever the input lost focus, so a click on a result, or on Clear on wide screens, did nothing. The results now stay open while focus is anywhere in the bar.
  - **Escape closes the results,** keeps the query and puts focus in the input. Changing the query opens them again.
  - **"No results found" reaches screen readers,** through a status region that's on the page from the start.
  - **The hint** sits before the search button, and shows only while the field is empty and focus isn't in the bar.

  The page also says which results lists SearchBarInput's `aria-expanded`, `aria-controls` and keys support.

  If you copied the example, copy it again.

- e0f307d: SearchBarInput's `aria-expanded` and `aria-controls` now follow the results parts mounted in its SearchBar, so the input says it's expanded only while a list of results is displayed, and its `aria-controls` never names a missing id (#204, #369). Before, cmdk set `aria-expanded="true"` on the input in every state, over an `aria-expanded` you passed. Its `aria-controls` named the results panel, `SearchBarResults`, whether or not one was mounted, and never the listbox. A SearchBar with no SearchBarResults, as in the docs' Size, Clear Button and Hint examples, pointed its input at an id that doesn't exist, which axe reports as `aria-valid-attr-value`. And since `aria-controls` never named the listbox, axe didn't treat it as the input's popup, so the docs' scrolling list failed `scrollable-region-focusable`.

  - **`aria-controls` names the listbox while a `SearchBarResultsList` is mounted,** even in a closed panel, else the `SearchBarResults` panel, else nothing. ARIA requires a combobox's `aria-controls` to name its popup, and the listbox holds the options the input's `aria-activedescendant` names.
  - **`aria-expanded` is `"true"` only while a list is displayed.** A list is displayed unless the `SearchBarResults` around it is closed, so a `SearchBarResultsList` with no `SearchBarResults` counts as displayed. With no `aria-controls` or `aria-expanded` of your own, the input:
    - with nothing mounted, is collapsed and has no `aria-controls`;
    - with a panel and no list, open or closed, is collapsed and names the panel, so an open panel showing only "No results found" leaves it collapsed;
    - with a list in a closed panel, is collapsed and names the listbox;
    - with a list in an open panel, or a list with no panel, is expanded and names the listbox.
  - **An `id` you pass `SearchBarResults`** still renders on the panel. The input names it while no list is mounted, the listbox once one mounts, and your `id` again after the list unmounts.
  - **Your values win.** An `aria-controls` or `aria-expanded` you pass `SearchBarInput` reaches the `<input>` unchanged in every state; cmdk used to replace your `aria-expanded` with `"true"`. Pass an `aria-controls` with an `aria-expanded`, since an expanded combobox must name its popup.
  - **Server rendering.** Server-rendered HTML has the input collapsed, with no generated `aria-controls`, until the page hydrates; an `aria-controls` or `aria-expanded` you pass still renders. Hydration matches it without a warning, and the input then takes the values above before the browser paints.
  - **Re-renders.** The input follows each panel or list mounting, unmounting, opening and closing before the browser paints, at the cost of at most one extra React commit. Typing that doesn't mount or unmount the list costs none.

  Nothing changes visually: the same elements and classes render. The props and ref types are the same, and typing, ArrowDown, ArrowUp and Enter calling a result's `onSelect` work as before while a list is displayed. The keys change while no list is displayed in the entry for #398, Home and End in the entry for #399, and the keys that reached the hidden `--` option in the entry for #205.

  **If you upgrade:**

  - **Tests, CSS or scripts that expect `aria-expanded="true"` on the input** now see `"false"` while no list is displayed: with no panel or list, with a closed panel, with an open panel that has no list, and in server-rendered HTML.
  - **Tests or scripts that find the panel through the input's `aria-controls`** now find cmdk's listbox while a `SearchBarResultsList` is mounted, and nothing while neither a panel nor a list is. Pass your own `id` to `SearchBarResults` and select the panel by it.
  - **Several copies of the library.** A SearchBar doesn't count the `SearchBarResults` or `SearchBarResultsList` of an older copy of the library, such as a second bundled copy in module federation, so with only those, its input reports collapsed. Render a SearchBar's parts from one copy.

  The docs (EN/MS) say that the input points `aria-controls` at `SearchBarResults`' `id` only while no `SearchBarResultsList` is mounted.

- 5fbf505: SearchBarInput is now named by its own `aria-labelledby`, then its own `aria-label`, then SearchBar's `label`. Before, SearchBar's `label` beat an `aria-label` on SearchBarInput, and cmdk replaced an `aria-labelledby` on SearchBarInput with its own. An `aria-label` named the input in Chromium, but not under dom-accessibility-api, which Testing Library uses.

  - **The first name given wins.** That's SearchBarInput's `aria-labelledby`, then its `aria-label`, then SearchBar's `label`, which cmdk renders in a visually hidden `<label>`. An `undefined`, empty or blank value counts as not passed, so a wrapper that forwards `aria-label={undefined}` leaves SearchBar's `label` naming the input.
  - **There is no default name.** ADR-0008's Scope gives a form control the author names no default. With none of the three, the input has no accessible name, and its placeholder doesn't name it either, so name every search input, for example `aria-label="Cari nama"`.
  - **A visible Label takes an `id`, not `htmlFor`.** cmdk owns the input's `id` and finds the input by it, so an `id` you pass SearchBarInput doesn't reach the `<input>`, and a Label's `htmlFor` names nothing. Give the Label an `id` and pass it to SearchBarInput's `aria-labelledby`, as for the date pickers: `<Label id="search-by-name">Search by name</Label>` with `<SearchBarInput aria-labelledby="search-by-name" />`. Clicking the Label doesn't focus the input.
  - **SearchBarInput takes no `asChild` (#206).** It always renders its own `<input>` through cmdk's `asChild`, so `asChild` is no longer in its props type. An untyped `asChild={false}` used to crash the render, and is now ignored.
  - **Nothing else changes here.** Typing, ArrowDown, ArrowUp, Enter calling a result's `onSelect`, `aria-describedby` and refs work as before, and server-rendered HTML carries the name before the page hydrates. Nothing changes visually. The input's `aria-controls` and `aria-expanded` change in the entry for #204 and #369, and the keys while no list is displayed in the entry for #398.

  **If you upgrade:**

  - **Passing both SearchBar's `label` and SearchBarInput's `aria-label`** now names the input by the `aria-label`, not the `label`.
  - **An `aria-labelledby` on SearchBarInput** now reaches the input, instead of being replaced by cmdk's.
  - **SearchBarInput's `aria-label` now names the input under Testing Library too,** so tests can find it with, for example, `getByRole("combobox", { name: "Cari nama" })`.
  - **`asChild` is no longer in SearchBarInput's type.** Remove it where you pass it.

  The docs (EN/MS), Storybook and the docs site's icon search now name every search input. The docs add an example with a visible Label, and document SearchBar's `label`, for example `label="Cari nama"`.

- dce477b: Several SearchBars can now share a page. Each SearchBar generates its own id for its results panel, `SearchBarResults`, so its input's `aria-controls` names only its own bar's results. Before, every SearchBar rendered `id="search-input"` on its panel and `aria-controls="search-input"` on its input. Two SearchBars on one page, such as a header search beside a page search, duplicated the id, and both inputs pointed at the first bar's panel.

  - **Your `id` wins.** An `id` you pass `SearchBarResults` is now rendered, and that bar's input points at it while no `SearchBarResultsList` is mounted. SearchBar used to overwrite it.
  - **Your `aria-controls` wins.** An `aria-controls` you pass `SearchBarInput` now reaches the `<input>`. SearchBar used to overwrite it with `search-input`.
  - **What the input names.** Its `aria-controls` names cmdk's listbox while a `SearchBarResultsList` is mounted, else the panel, else nothing, as the entry for #204 and #369 describes.
  - **Server rendering.** Server-rendered HTML has the input collapsed, with no generated `aria-controls`, until the page hydrates, and it hydrates without a warning (#204, #369).

  The generated id comes from React's `useId()`, so don't rely on its format; it differs between React 18 and 19. Nothing changes visually: the same elements and classes render.

  **If you upgrade:** update tests, CSS or scripts that select `#search-input`. Pass your own `id` to `SearchBarResults` and select that instead.

  The docs (EN/MS) list `id` on `SearchBarResults`.

- ae32c74: The docs' Select pages (EN/MS) now say what the library does where the design guideline's images show a search field or a Clear button inside the list: Select has neither, because the keyboard can't reach a control there. The develop pages gain a Clear button beside a `multiple` Select, which moves focus to the trigger as it hides itself, and no longer offer SearchBar as a way to choose from a list.
- 5b4bc2c: The docs' Select and Dropdown pages (EN/MS) now say that a disabled `<fieldset>` around the component disables it too, with `disabled` passed to a Select's Label as well so the label dims. The Dropdown pages also say that `disabled` on `DropdownTrigger` disables the menu, warn that with `asChild` a `disabled` on the child overrides it, even `false` or `undefined`, and list `disabled` in DropdownTrigger's props. Select and Dropdown each gain a Storybook story in a disabled fieldset.
- bb329b5: A `className` or `style` on SelectValue now styles the value the trigger shows: the placeholder, the picked item's text or what `children` renders (#526). Before, the types accepted both and neither reached the page, because Radix drops them. `truncate`, for example, now shortens a long value in a trigger with a limited width.

  - **A `<span>` around the value takes them.** It's there only when you pass one of the two, so other selects render the same markup as before. The label, the counter and the icon stay outside it, and `ref` and other props still go to the value's own element.
  - **A `multiple` select without `children` ignores them,** as it shows only its counter.

  **If you upgrade:** look for a `className` or `style` already on a SelectValue. It did nothing before, and now it shows.

  The Select docs (EN/MS) list both props. The docs site's community form no longer passes SelectValue a `bg-danger-50`, which would have started to show.

- cae6623: SiteLink with `asChild` now renders your element through Link, as a SiteLink without `asChild` does. Before, the element got none of Link's classes, so on hover it only changed colour, at once, and didn't underline like the other footer links. In a `SiteLinkGroup`, `<SiteLink asChild><a href="#s2">Two</a></SiteLink>` rendered `<a href="#s2" class="hover:text-txt-black-900 line-clamp-1 lg:col-span-full text-txt-black-700">`.

  The same link now renders `<a href="#s2" class="transition-colors box-decoration-clone focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-fr-primary no-underline hover:underline text-inherit decoration-inherit hover:text-txt-black-900 line-clamp-1 lg:col-span-full text-txt-black-700" target="_self">`, the same element a SiteLink without `asChild` renders.

  - **Link's classes.** Your element now gets the same classes as a SiteLink without `asChild`, followed by any classes of its own. It underlines on hover and its colour transitions, like the other footer links.
  - **`target="_self"`.** Your element gets `target="_self"`, unless it sets its own `target`. Next.js `Link` keeps client-side navigation, because Next.js handles a `_self` link as a plain click.
  - **SiteLink's props work with `asChild`.** Your element takes SiteLink's `href` unless it has its own. Before, SiteLink dropped its `href`, so an element with none wasn't a link. `newTab` now gives `target="_blank"`, `primary` the primary text colour, and `underline` Link's underline style. Before, they reached your element: `underline` rendered as an attribute HTML doesn't define, `newTab` and `primary` did nothing, and React warned about `newTab` and `primary`. It no longer does.
  - **Your element's own props still win.** Its own `href` and `target` beat SiteLink's.

  **If you set a colour on the element outside a `SiteLinkGroup`:** it now carries `text-inherit`, as it already does under `<Link asChild>`. A colour class on it, such as `text-gray-400` or an arbitrary colour, may now lose to `text-inherit`, since Link doesn't merge classes and the stylesheet's order decides. Put the colour on a `<span>` inside the element instead. Inside a `SiteLinkGroup` the colour doesn't change, because the group's `text-txt-black-700` already applies.

  **If you put MYDS `<Link asChild underline="hover">` between SiteLink and your router link,** as a workaround, you no longer need it: SiteLink now does what the workaround did. Left in, it looks the same.

  The props types don't change, and a SiteLink without `asChild` renders as before.

  The docs (EN/MS) now document `asChild` in the `SiteLink` props table, and show `SiteLink` with `asChild` around a Next.js `Link`.

- b72f44b: Every page of both sites opens with MYDS's skip link, "Skip to main content" or "Langkau ke kandungan utama" (#421). Only the docs pages had one, which came with Fumadocs 17 and was in English on Malay pages too. It's hidden now, so there's one link per page.

  - **Where it goes.** To the page's content, after the site's header. The page title shows below the sticky bars, which covered it on phones.
  - **One `<main>` per page.** The home and not-found pages had one inside another, and Fumadocs' held the site's header. Now each page's `<main>` holds only its content, and the site's footer is a `<footer>` after it.
  - **apps/standard has its own not-found page,** in Malay and in the site's frame. It showed Next.js's English one.
  - **The Skiplink page's preview** no longer puts a second `<main>` on the page.

- a5002a3: SkipLink is now fixed to the window, appears at once, and isn't printed, as the design guideline's Skip link page shows it (#220). It was positioned against the page and faded in over 500ms. On a scrolled page, Tab scrolled the page back to the top to show it. When a CookieBanner closed on a scrolled page, it moved focus to the skip link without scrolling, so the link was drawn above the window, and nothing on screen showed where focus was.

  - **Fixed to the window.** When it has focus, the link appears 16px from the window's left edge and 44px from its top, above the sticky Navbar, however far the page is scrolled. Tab no longer scrolls the page to show it, and after a CookieBanner closes, the link shows inside the window.
  - **No fade.** It shows in the first frame it has focus and hides in the first frame after it loses focus, with or without reduced motion. Its `transition-all duration-500 ease-in-out` is replaced by `transition-colors`, so only its colours transition: hovering it still fades its background.
  - **Not printed.** It's hidden when the page prints (`print:hidden`), as the Masthead, Navbar and Footer are.
  - **Unchanged.** It still shows on any focus, from Tab or from script, which CookieBanner's close relies on. Its props, types and exports don't change.

  **If you upgrade:**

  - A wrapper with `position: relative` no longer contains the link, which now appears at the top left of the window. To keep it inside a wrapper, such as a preview box, give the wrapper `contain: layout` (`contain-layout`) or a transform.
  - Tests or CSS that read the link's position or opacity see it fixed, and at full opacity in the first frame it has focus.

  `full.css` in `@amerfathullah/myds-style` already has the classes SkipLink now uses, so it doesn't change.

  In `DESIGN.md`, the SkipLink entry says the link is fixed to the window, what its 16px and 44px are measured from, that it appears at once, and that it hides when printed. Motion no longer lists it under `ease-in-out`. The preview pages' skip link is fixed and appears at once, and the page frame specimen's stays inside its card.

  The design guideline's Skip link page (EN/MS) now describes what the page frame and SkipLink do:

  - **The example** is HTML, fenced as `html`. The cookie banner, the Masthead and the Navbar are comments, so the main content no longer parses as inside a `<nav>`. The target is `<main id="main-content" tabindex="-1">`, the `<input>` has no `tabindex`, and the two `myds-` classes, which exist nowhere else, are gone. A sentence after it says it shows placement only, and links to the develop docs' Skiplink page. On the Malay page, the link text and the comments are Malay.
  - **Note 2** tells authors to give the target `tabindex="-1"`, so the skip link can move focus to it without adding a Tab stop, and not to add `tabindex="0"` to content that isn't interactive. It used to tell them to add `tabindex="0"` anywhere.
  - **How it works** says the link is hidden until it has focus, what the first TAB does while a cookie banner is shown, and that closing the banner moves focus to the link. ENTER moves focus to the main content section, and the next TAB reaches the first focusable element in it. The page used to say ENTER focused that element.
  - **The TAB section** names the Masthead's trigger, then the Navbar's logo, as the stops after the skip link, where it named the nav buttons. A note before the demos says the images and videos are design mockups, and how a MYDS page differs from them.
  - **Wording.** Both pages write TAB, ENTER, "Tab stop" and "Tab order" the same way, call the skip link a link, not a button, and say "`<body>` tag". The Malay page translates its "Where to use?" heading, and adds "sejurus", "serta-merta" and the shadow's name, Shadow/context-menu. The English page's grammar is fixed.

  On the develop docs' Skiplink page (EN/MS), the Code and Anatomy snippets' `<main id="main-content">` has `tabIndex={-1}`, as the Preview's does. The Preview's box keeps the link inside it with `contain-layout`, so Tab still shows it there.

- c920fe3: The design guideline's Skip link page (EN/MS) now puts skip links first, outside any `<header>`. It told authors to wrap skip links inside the page's `<header>`, but MYDS's Navbar renders that header after the Masthead, so a skip link inside it can't come first. Skip links still come right after `<body>`, or after the cookie banner if one is used, and never inside `<nav>`.

  The page's example link now points at its target. The example's attribute values use straight quotes instead of curly ones, and its target is `id="main-content"` instead of `id="#main-content"`, so the link's `href="#main-content"` matches it.

- 346d0de: The develop docs' Skiplink pages (EN/MS) now have an Anatomy block and a Code tab that compile, and say where `Skiplink` goes in the page. The Anatomy block and the Code tab each wrap the `Skiplink` and its `<main id="main-content" tabIndex={-1}>` target in one fragment. Before, each listed two sibling elements with no parent, so neither compiled. A new Placement section (Kedudukan on the Malay page) says to render `Skiplink` first in `<body>`, right after the `CookieBanner` if the page shows one, outside any `<header>` and `<nav>`, and to give the `<main>` it points at `tabIndex={-1}`. It shows the page frame and links to the design guideline's Skip link page. On the Malay page, the skip link reads "Langkau ke kandungan utama" in the preview, the code and the new section.

  The Malay Accessibility page now calls a skip link "pautan langkau", as the design guideline's Malay page does, in place of "pautan lompat". Its page layout example's link text is "Langkau ke kandungan utama".

  Every skip-link example in the docs now gives its `<main id="main-content">` target `tabIndex={-1}`, as the design guideline asks: the Accessibility page's page layout example and the CookieBanner page's Placement example (EN/MS) gained it.

- eef221c: The design guideline's Summary list page (EN/MS) now describes the table markup the library uses. It said the summary list used `<dt>` and `<dd>` elements, but the library renders a `<table>`, one row per key-value pair. The key is now the row's header (`<th scope="row">`), and the value and the optional actions are cells (`<td>`). Each part's purpose, the mention of the Table component's style and the three numbered parts, which match the anatomy image, are unchanged.
- 3b1c9d5: `SummaryListHeader` now renders an `<h2>` by default instead of an `<h1>`, so a summary list no longer adds a second `<h1>` to a page that has its own, and `asChild` lets its title take the level the page's outline needs. Before, a page with its own `<h1>` and two summary lists had three.

  - **`asChild` chooses the heading.** Pass `asChild` and your own heading to give the title the level your page needs, e.g. `<SummaryListHeader asChild><h3>Applicant Details</h3></SummaryListHeader>` for a summary list in an `<h2>` section. Your heading gets the header's classes. To restyle the title, pass `className` to `SummaryListHeader`, which merges your classes with its own; with `asChild`, the classes on your heading are added after the header's without that merge.
  - **A forwarded ref.** A ref on `SummaryListHeader` is the heading it renders: the `<h2>`, or your heading with `asChild`. On React 18 it used to be dropped, with React's "Function components cannot be given refs" warning.
  - **Nothing else changes.** The same classes render, so the title looks as before unless your CSS styles headings by element. Its props are now typed as an `<h2>`'s, with `asChild`; code written against the old `<div>` props, refs and event handlers included, still compiles. The other SummaryList parts are unchanged.

  **To migrate:**

  - Update tests or CSS that select the header as `h1`, or with `getByRole('heading', { level: 1 })`.
  - Check pages whose CSS styles `h2` differently from `h1`. Inside a Tailwind Typography `prose` container, for example, the title now takes prose's `h2` margins, 40px above it at its size. Add `not-prose` to the header (`<SummaryListHeader className="not-prose">`) to keep its spacing.
  - To keep an `<h1>`, write `<SummaryListHeader asChild><h1>…</h1></SummaryListHeader>`.

  The docs (EN/MS) say the header is an `<h2>` by default, show `asChild` with an `<h3>`, and list `asChild` in its props. In Storybook, a new story renders it as an `<h3>` under an `<h2>`.

- 73ac5f4: `SummaryList`, `SummaryListBody`, `SummaryListRow`, `SummaryListTerm`, `SummaryListDetail`, `SummaryListAction` and `SummaryListAddition` now forward their refs, so a ref on them works on React 18. Before, React 18 dropped it: an object ref stayed `null` and a callback ref was never called. In development React warned "Function components cannot be given refs"; in production it said nothing. React 19 already passed the ref on, and still does.

  Each ref is the element the part renders: the list's `<div>`, the body's `<table>` (not the `<tbody>` inside it), the row's `<tr>`, the term's `<th>`, and the detail's, the action's and the addition's `<td>`. `SummaryListHeader` already forwarded its ref.

  Nothing else changes. The parts render the same markup, and their props types are the same. Each export's type is now a `ForwardRefExoticComponent` over those props, as Table's parts are, and code that assigns one to its old `FunctionComponent` type still compiles.

  The docs (EN/MS) say each part forwards its `ref`, and that `SummaryListBody`'s is its `<table>`.

- cda3853: `SummaryListTerm` and `SummaryListAction` now lay out as table cells, so `colSpan` and `rowSpan` work on them, and a row without a detail lays out as a table. Both were `display: flex`, so the browser wrapped each in an anonymous cell that ignored their spans:

  - **An action with `colSpan={2}`** filled only its own column, and left the next one empty. It now spans both.
  - **A term with `rowSpan={2}`** spanned one row. The next row's detail moved into the term column, which grew to most of the list's width. The term now spans both rows, and the detail stays in its column.
  - **A term with `colSpan={2}`** spanned one column, and its row's action rendered under it. The term now spans both columns, with the action beside it.
  - **A row with a term and an action but no detail** rendered the action under the term. The action now takes the next column, beside the term. That's the detail's column, so give the action `colSpan={2}` to line its buttons up with other rows' actions.
  - **A row with two actions, or two terms,** stacked them in one column. Each now takes a column of its own. To stack buttons as before, put them in one action, in your own `<div className="flex flex-col items-end gap-3">`. To stack terms, put them in one term, in your own `<div className="flex flex-col items-start gap-6">`.

  Each part now lays its children out in a flex row inside its cell, as the cell itself used to, so lists look as before, in both themes and in right-to-left pages. That includes terms holding icons or several elements, and terms that wrap. The term is still a `<th scope="row">`, and the accessibility tree doesn't change, except where an `empty:hidden` class no longer hides a term or an action, as below. No props or types change.

  **If you style the children through `SummaryListTerm` or `SummaryListAction`:** `className` and the other props still go on the `<th>` or `<td>`, but the children now sit in a `<div>` inside it. So these no longer reach them:

  - flex classes such as `gap-2`, `items-center` or `justify-start`;
  - classes and page styles that select the cell's direct children, such as `space-x-2`, `*:mr-2`, `[&>svg]:size-5` or `td > button`.

  Put them on your own wrapper, e.g. `<SummaryListAction><div className="flex gap-2">…</div></SummaryListAction>`. To move an action's buttons off the right edge, give your wrapper `flex-1` too, e.g. `<div className="flex flex-1 justify-start">`.

  The `<div>` changes a few other things:

  - Content you add with `before:` or `after:`, such as a required field's `after:content-['*']`, now sits outside the `<div>`, on a line of its own. Put it on your own element inside, e.g. `<SummaryListTerm><span className="flex after:content-['*']">Full name</span></SummaryListTerm>`.
  - A term always holds the `<div>`, so `:empty` and `empty:` classes no longer match an empty term. An action with no children, or only `null`, `undefined`, booleans or `""`, as in `{canEdit && <EditButton />}`, is still an empty cell. But an action whose children render nothing, such as an empty fragment or a component that returns `null`, now holds the `<div>`, so `:empty` and `empty:` no longer match it either: put the condition in the action, as above.
  - A class or page style that selects the `div`s in a list, such as `[&_div]:py-0.5` on `SummaryListBody`, now selects these too. Select your own elements by class instead.

  **Don't change the term's or the action's own `display`**, e.g. with `flex`, `block` or `line-clamp-2`. A cell that isn't `table-cell` loses its spans again, and the class lays out the cell around the `<div>`, not the children, so `line-clamp-2` no longer clamps a term. Put such classes on your own element inside. To hide an action on small screens, use `hidden sm:table-cell`. `hidden sm:flex` still looks as it did, but costs the action its spans. An action you already made a table cell, with `table-cell` or `hidden sm:table-cell`, now lays its buttons out like any other action: in a row, against its end edge, on the row's first line. Before, each button sat on a line of its own, against the start edge, in the row's middle.

  **If you set a width or a height on `SummaryListTerm` or `SummaryListAction`:** it now sizes a table cell, not a box inside one. The detail takes all the width the other columns' minimums leave, so a fixed width such as `w-64` or `style={{ width: 250 }}` no longer widens a column, and `w-0` no longer squeezes an action's buttons. Use a minimum width instead, e.g. `min-w-[250px]`, which works before and after this change. A percentage width such as `w-1/3`, which did nothing before, now sizes the term's column. A height such as `h-12` now sets its row's minimum height, and `min-h-*` and `max-h-*` do nothing: to size a box, put the height on your own element inside, less the cell's padding, e.g. `h-6` in a term or `<div className="flex h-9">` around an action's buttons for the old `h-12`. An empty term or action with `h-12` or `min-h-12` no longer pushes the rest of its row down.

  **Classes and page styles that act on a table cell now act on the term and the action as cells**, as they already did on the detail:

  - A background, a border or a click handler covers the cell's full height, and borders join the table's. They used to cover only a box the height of the content.
  - `align-top` and `align-middle` now place the cell's content in its row.
  - A rule such as `td { vertical-align: middle }` now reaches the action, and `th { vertical-align: middle }` the term, whenever it beats their own `align-baseline` class: with `!important`, outside a cascade layer, in a layer declared after Tailwind's, or in Tailwind's utilities layer with a stronger selector, as `[&_td]:align-middle` on `SummaryListBody` has, or with an equal one that Tailwind puts later, as `*:align-middle` on a row has. It moves the action's buttons, or the term's text, from the row's first line to its middle: leave them out of it, e.g. `:is(th, td):not(.align-baseline)`.
  - An empty term or action with tall vertical padding, e.g. `py-4` or a page rule `td { padding: 16px }`, no longer pushes its row's text down as far. An empty action, like any empty table cell, takes no part in its row's baseline, so its padding can only make the row taller. An empty term holds the `<div>`, so its top padding still counts toward the row's baseline, but its bottom padding no longer does.

  Text read with `innerText`, or copied from a selection of the list, changes in its whitespace only. It gains tabs between some cells, but a line break still separates the term, the detail and an action with children, so unlike a plain table's, a row doesn't read or copy as one tab-separated line. An empty action, like any empty cell, adds no line break of its own, so a `SummaryListAddition` after one can join the line before it. Each cell's own text doesn't change.

  On the docs site, the rule that centres table cells now leaves out cells with `align-baseline`, so the actions in its summary list examples stay on their row's first line, as before.

  `full.css` in `@amerfathullah/myds-style` gains `align-baseline`.

- a02e65c: The docs and Storybook now name each summary list's table from its header, and show authors how to do the same. `SummaryListBody`'s `<table>` has no accessible name of its own, and the `SummaryListHeader` before it doesn't name it, so a screen reader user moving between a page's tables, or listing them, reached a table with no name.

  - **The docs (EN/MS).** The main example gives the header an `id` and passes it to `SummaryListBody`'s `aria-labelledby`, in its code and its preview, and the `asChild` example's code does the same with its `<h3>`. A note under `SummaryListBody` says how to name the table: point `aria-labelledby` at the header's `id`, which goes on your own heading with `asChild`; use `aria-label` only when no visible title names the table; make each id with `useId()` where a list renders more than once; and don't put a `<caption>` in the body. Its example passes an `aria-label`, and its props list `aria-labelledby` and `aria-label`.
  - **Storybook.** Every SummaryList story names its table from its header, with an id from `useId()`, so no id repeats on the docs page.

  `@amerfathullah/myds-react` doesn't change: `SummaryListHeader` already passes `id` to its heading, and `SummaryListBody` passes `aria-label` and `aria-labelledby` to its `<table>`.

- 6e2ff6c: Switch (`Toggle` + `ToggleThumb`) can now be named in your site's language, keyboard users meet it once, and a disabled fieldset disables it.

  - **The checkbox is the switch.** ToggleThumb's visually hidden `<input type="checkbox">` now has `role="switch"` and is the switch's one tab stop. The track beside it is hidden from assistive technology (`aria-hidden="true"`) and no longer takes focus or keys. Keyboard users met two tab stops per switch, and the first showed no focus indicator.
  - **No more "Toggle".** Every switch was announced as "Toggle", whatever it controlled. It now has no default name, so name each one:
    - a `<Label htmlFor>` with Toggle's `id` now names the switch itself;
    - or pass the new `aria-label` or `aria-labelledby` prop to ToggleThumb, for example `<ToggleThumb aria-label="Pemberitahuan e-mel" />`. ToggleThumb also takes `aria-describedby`. These go to the checkbox.
    - The `ToggleThumbProps` type is exported.
  - **Keys.** Space toggles the switch, as on any checkbox, and Enter still toggles it. Each calls `onCheckedChange` once. Enter now clicks the checkbox, so it fires the same native `change` event as Space, and it no longer submits a form around the switch.
  - **Disabled fieldsets.** Inside a `<fieldset disabled>`, a switch without its own `disabled` looked disabled but still toggled with Space and Enter. Now it is disabled: Tab skips it, and no key or click changes it.
  - **Focus ring.** The track shows the 3px `fr-primary` ring while the switch has keyboard focus, so a click or a tap on it or its Label shows none. Under forced colours it shows an outline only then; before, the outline showed at rest too.
  - **Hooks.** Toggle now calls `useId()` on every render, so adding or removing `id` no longer breaks React's order of hooks.

  Apart from focus, nothing changes visually: the track has the same sizes, colours, thumb and cursor.

  **If you upgrade:**

  - **A switch without a label** is now announced with no name, and accessibility checkers such as axe flag it. Give it a `<Label htmlFor>` or an `aria-label`.
  - **Don't wrap a Toggle in a Label.** That nests ToggleThumb's own `<label>` inside the Label's, which HTML doesn't allow, and axe's `label` rule now flags it. Use `htmlFor` with Toggle's `id`.
  - **`className` on ToggleThumb** still styles the track. The track never takes focus itself, so style its focus with `peer-focus-visible:`, not `focus:` or `peer-focus:`.
  - **Tests that found the switch by `role="switch"`** now find the `<input type="checkbox">`, which has no `aria-checked`; read its `checked` instead.

  `full.css` in `@amerfathullah/myds-style` carries the new classes.

  The docs (EN/MS) name every switch with a Label, document `id` and ToggleThumb's props, and say how to name a switch, which keys toggle it and that a disabled fieldset disables it. Every Toggle story in Storybook names its switch, and new stories show an `aria-label` and a disabled fieldset.

- fa92e36: TableTooltip's trigger now has a hit area of at least 24×24, and its ref and every prop but the tooltip root's reach the trigger button. The trigger was only its 16px question-mark icon, under WCAG 2.5.8's 24×24 minimum and the design guideline's minimum trigger size. Every prop but `aria-label` went to the tooltip root, which renders no element, and the ref was ignored.

  - **Hit area:** an `::after` reaches 4px past each side of the trigger, so hovering anywhere in a 24×24 box centred on the icon opens the tooltip, and the pointer shows the `help` cursor over all of it. Beside a DataTable's sort or widen button, whose row makes the trigger 18px high, the area is 24×26, and it meets that button without covering it. The icon, the trigger's own box, the focus ring around that box, the header row's height and the column widths don't move, and the tooltip opens where it did. A pinned DataTable column scrolled over the trigger still covers it. DataTable's `meta.tooltip` gets the same hit area.
  - **Props:** `open`, `defaultOpen`, `onOpenChange`, `delayDuration` and `disableHoverableContent` still go to the tooltip root. Every other prop now goes to the trigger button: `className` (after the library's classes), `id`, `style`, `type`, event handlers, and `data-*` and `aria-*` attributes. Before, `className`, `id`, `style`, `type` and event handlers were TypeScript errors, and `data-*` and `aria-*` attributes were dropped without a warning. For example, `type="button"` now stops a TableTooltip inside a form from submitting it.
  - **Ref:** a ref on TableTooltip is now the trigger `<button>`. It was a TypeScript error, and stayed `null`.
  - **Name:** the trigger is still named "Tooltip" when `aria-label` is left out or `undefined`, as DataTable passes it for a column with no `meta.tooltipLabel`.

  TableTooltip's props are now the trigger button's, without `children` and `asChild`, plus the root props above, the tooltip's content as `children`, and `aria-label`. Code that passed only the root props, `children` and `aria-label` still compiles and behaves as before.

  The docs (EN/MS) say which props reach the root and which reach the trigger, give the trigger's hit area, and show how to keep a plain Table header's name to its text with `aria-labelledby` and an id from `useId`, or with `aria-label`, since a TableTooltip's name otherwise joins its header's. The DataTable page now says to hover over or focus the question-mark icon, not the column header.

- ba86cf6: The selected `pill` or `enclosed` tab can now be seen in both themes. It was set apart by a fill at 1.10:1 to 1.19:1, on `enclosed` a border as faint, and a text colour that a hovered tab has too. In dark, that colour is 2.56:1 from the other tabs'.

  - **The selected tab now has a 2px line under its label,** in `txt-primary`, inside the tab and as wide as its content. It contrasts at least 4.7:1 with the tab's fill in both themes. It's the line that forced colours already paint, now coloured in normal colours too. The fills, the `enclosed` tab's border and the text colours stay. The `line` variant looks the same as before.
  - **An `enclosed` tab is 4px narrower,** at the same height. An empty `::before` pushed its label 4px towards the tab's end. Without it, the label has the same space on both sides, and the line sits right under it.
  - **To recolour the line,** pass TabsTrigger a `className` with `!`, such as `data-[state=active]:after:border-danger-600!`. `data-[state=active]:after:border-transparent!` hides it in normal colours, and forced colours still paint it.
  - **This departs from the design guideline,** whose Tabs images draw no line on these two variants. DESIGN.md records it as a Divergence, and the Tabs docs pages (EN/MS) describe the line.

  `full.css` in `@amerfathullah/myds-style` gains `data-[state=active]:after:border-txt-primary`, and loses `before:py-2` and `before:py-2.5`.

- 5057e46: The theme files now set the browser's `color-scheme`, `light` on `:root` and `dark` on `.dark`, so the browser draws its own parts to match the theme. Nothing set it before, so in the dark theme the browser drew them as it does for a light page. Both entries carry the change, the Tailwind import and `full.css`, and so do the standalone `light.css` and `dark.css`.

  - **Inside `.dark`, on `<html>` or on a subtree, the browser draws its own parts dark:** scrollbars, number spinners, the pickers of native date and time inputs, and native form controls in your own markup, such as checkboxes and range sliders. MYDS's Checkbox, Radio and Select draw no native control, so they look the same.
  - **The browser's focus ring is drawn for a dark page** on your own links and buttons that have no focus style of their own. It was drawn for a light page, so its dark inner line almost vanished in the dark theme.
  - **On a dark root,** with `.dark` on `<html>`, three things change. `bg-bg-white text-txt-black-900` on `<body>` avoids the first two:
    - Where nothing colours `<html>` or `<body>`, the page shows the browser's dark canvas, which isn't MYDS's dark background.
    - Text with no colour of its own turns white instead of black.
    - An iframe whose document doesn't declare dark shows an opaque light canvas instead of a transparent one.
  - **In the light theme, an app's `<meta name="color-scheme">` no longer decides the scheme:** the root computes `light`. With `<meta name="color-scheme" content="light dark">` on a dark OS, scrollbars and form controls were dark and default text was white. They're now light, and default text is black.
  - **To override it,** put a Tailwind `scheme-*` utility, such as `scheme-light`, on `<html>` or on a `.dark` element, or set `color-scheme` in an inline style or in a rule of your own outside any layer. MYDS sets it in `@layer base`, so each of these wins.

  Only `.dark` sets `dark`. Under a custom theme class, such as `system`, the root keeps `light` unless you set `color-scheme` for that class. `.dark` wins on `<html>` only because `dark.css` comes after `light.css`, as both entries already import them, so keep that order if you import the standalone files. ThemeProvider and `getThemeScript` don't change.

  The docs (EN/MS) say, in Style Configuration's Theme section, that the theme files set `color-scheme`, that `light.css` comes before `dark.css`, and to put `.dark` on `<html>` and colour `<body>` with the theme's tokens. In ThemeSwitch's Custom Themes, they say that a custom theme class keeps `light`.

- 93e922c: `setTheme` outside a ThemeProvider, from a ThemeSwitch with no provider above it or from an app's own `useTheme()`, now logs one console warning per page, where it used to fail silently. The theme still doesn't change. Rendering a ThemeSwitch logs nothing: only a click, a choice or a call to `setTheme` does. The warning says `setTheme("dark")` (with the theme it was given) was called outside a ThemeProvider. To fix it, wrap the app in one ThemeProvider from `@amerfathullah/myds-react/hooks`, above every ThemeSwitch and `useTheme` call, or feed `ThemeContext.Provider` from your own theme state or another theme library. Test suites that fail on console output, and click a ThemeSwitch with no provider above it, will see the warning.

  The ThemeSwitch and useTheme develop pages (EN/MS) say so in the callouts that tell you to wrap the app in ThemeProvider.

- 5368d8a: The Navbar develop page's first Code tab and the Login develop page's "Render Page" block (EN/MS) now wrap `ThemeSwitch` in one `ThemeProvider` from `@amerfathullah/myds-react/hooks`, so copying them gives a switch that changes the theme. Before, neither had a provider, and a `ThemeSwitch` with no `ThemeProvider` above it never changes the theme. "Render Page" says in a comment to leave its provider out if the app already has one at its root. The Navbar Action sample and `LoginTemplate` say in a comment that `ThemeSwitch` needs one `ThemeProvider` at the app's root. They get no provider of their own, so an app with one at its root doesn't get a second. The Login page no longer lists dark/light mode toggling as logic the template lacks, and its Customization section no longer names the toggle among the components to wire up.

  The Navbar stories in Storybook render under one `ThemeProvider`, so their toggle changes the theme.

- 0efbfe7: ThemeSwitch now shows and names a theme it doesn't list. Before, when ThemeProvider's theme wasn't one of a ThemeSwitch's `themes`, the toggle was an empty, unnamed button that screen readers announced as just "button", and the select's value was blank. That happens with `<ThemeProvider defaultTheme="system">` and a default ThemeSwitch, or when System is chosen in another switch.

  - **New `toggleLabel` prop,** defaulting to "Theme". It names the toggle while the provider's theme isn't one of its `themes`, and the toggle shows a monitor icon (`DesktopIcon`), styled like the theme icons. Set it in your site's language, for example `toggleLabel="Tema"`. It never reaches the DOM, and it never names the select, which keeps `selectLabel`.
  - **The select shows the monitor icon alone** while its value isn't one of its `themes`. It shows no text, which screen readers would read after its name as "Theme, Theme". None of its options is marked selected.
  - **A one-theme switch now switches to its theme.** From a theme it doesn't list, a click on the toggle goes to the first of its `themes`, as a switch with two or more already did. A switch with only one theme ignored every click and choice; now a click or a choice switches to that theme and calls `onChange` with it. Once it's on that theme, a click does nothing.

  Nothing changes for a theme the switch lists: the toggle is named by its `label` and shows its icon, and the select shows both.

  The docs (EN/MS) and Storybook's controls document `toggleLabel`.

- 13079dd: On small and short windows, toasts, the Navbar and CookieBanner no longer cover each other's controls.

  - **Toasts stack above the cookie banner.** Below `lg:` (1024px), while a CookieBanner is shown, the toasts sit above it and follow it as it changes size. Before, on a phone a toast covered the banner's "Customise" and "Save preferences" buttons. With no banner, and from `lg:` up, they're at the window's bottom as before.
  - **CookieBanner leaves 100px free above it.** The Masthead and the Navbar, which stack in front of it, no longer cover its title and close button in a short window, such as a phone held sideways. Content that doesn't fit scrolls inside it, as before. In a window under about 250px tall, as at high zoom, the banner can still be 128px tall.
  - **A toast's margin widens from 18px to 24px at `md:` (768px)**, as the design guideline says, not at `sm:` (640px).
  - **When toasts don't all fit, the newest stays whole** and the oldest are cut off. Before, all of them were squashed to fit. This applies with no banner too.

  No props, types or exports change. A `className` that sets the toast viewport's `bottom-*`, or CookieBanner's `max-h-*`, still wins. CookieBanner's also needs a `md:max-h-*`, as before.

  `DESIGN.md` and the docs (EN/MS) describe the new layout.

- 211e3e0: The Toast pages (EN/MS) now say when a toast's countdown bar pauses, that a toast with `duration={Infinity}` has no bar, and that `ToastProvider`'s `duration` sets the default for its toasts.
- 3935cb9: The Toast develop pages (EN/MS) show code you can copy as it is. The first Code tab shows what its Preview does: a button that publishes a toast with `useToast().toast()`, and an `AutoToast` that shows it. Advanced Usage is a complete toaster composed from the toast's parts, `ToastIcon` and `ToastProgress` among them, that shows each toast `toast()` publishes. Both, and the Anatomy block, open with `"use client"` and import everything they use. Before, they used `ToastClose`, `toasts`, `props`, `toast()` and `useEffect` without importing or defining them, and imported `ToastIcon` and `ToastProgress`, which weren't exported. The Malay page has one Anatomi block, which now parses, where the English page has its Anatomy block. The props section documents `ToastIcon` and `ToastProgress`.

  The Toast story's Usage block in Storybook shows the same two samples.

- 07246f7: `toast()` takes `duration`, the time in milliseconds before that toast closes (#392). Before, only `AutoToast` took one, for all its toasts.

  - **Keep one toast open:** `toast({ variant: "error", title: "Error: Your draft wasn't saved", duration: Infinity })` stays until the user closes it, with no countdown bar. Use it when the toast is the only place an error shows.
  - **A toast's own `duration` wins** over `AutoToast`'s. Without either, every toast still closes after 5 seconds, an `error` too.
  - **In a toaster you compose by hand,** pass each event's `duration` to its ToastRoot, as the docs' Advanced Usage toaster now does: `<ToastRoot duration={event.duration}>`. Without it, a `duration` passed to `toast()` has no effect.

  The docs (EN/MS) have a new Duration section on the Toast page, which says when to keep a toast open.

- 0752301: Only error toasts now interrupt the screen reader. Toasts of every other Variant are announced politely, at the next pause, and `toast()` takes `type`. Before, neither ToastRoot nor AutoToast set `type`, and `toast()` couldn't, so unless you passed `type` to ToastRoot or AutoToast yourself, every toast got Radix's default, `"foreground"`, and was announced assertively. A `success` toast interrupted what the screen reader was reading just as an `error` did, and the second of two toasts could cut off the first.

  - **The default follows the Variant.** ToastRoot sets `type` to `"foreground"` for an `error` toast, so it is announced assertively. It sets `"background"`, which is announced politely, for `message`, `success`, `info` and `warning`, and for a toast whose `variant` is unset or `null`, which is a `message`. A `type` of `undefined` gets the Variant default, never Radix's `"foreground"`.
  - **`toast()` takes `type`.** `ToastEvent` gains an optional `type?: "foreground" | "background"`. Pass `type: "foreground"` for a toast of another Variant that must be heard at once, for example `toast({ variant: "warning", title: "Warning: Your session is about to end", type: "foreground" })`, and `type: "background"` for an error that can wait.
  - **A toast's own `type` wins.** A `type` in `toast()` wins over AutoToast's `type`, which wins over the Variant default. On a hand-composed ToastRoot, the `type` you pass wins over the Variant default.
  - **`type` isn't the design guideline's Type**, which is `variant`. It sets only how urgently screen readers announce a toast.
  - **Nothing else changes.** Nothing changes visually: the same elements, classes and sizes render. Each toast is still announced in a visually hidden `role="status"` span, with "Notification", or your `announceLabel`, before its text. The props and ref types, and ToastContext's value, are the same; only `ToastEvent` gains a field.

  **If you upgrade:**

  - `<AutoToast type="foreground" />` brings back the old behaviour for every toast. `type: "foreground"` in `toast()` brings it back for one toast, and `type="foreground"` on a hand-composed ToastRoot for that toast.
  - In a toaster you compose by hand, pass each event's `type` to its ToastRoot, as the docs' Advanced Usage toaster now does: `<ToastRoot variant={event.variant || "message"} type={event.type}>`. Without it, a toast ignores the `type` passed to `toast()` and gets its Variant's default.
  - Update tests that expect `aria-live="assertive"` on a toast that isn't an error.

  The docs (EN/MS) say this in a new Screen readers section on the Toast page, and document `type` in ToastRoot's and AutoToast's props and in `ToastEvent` on the useToast page. The docs' Advanced Usage toaster, and the Toast story's Usage block in Storybook, pass each event's `type` to its ToastRoot. The docs site's own toasts follow the Variant default.

- 1695289: The develop Tooltip pages (EN/MS) show code whose names are all imported, and give the right delay. The controlled and content placement Code tabs now import `QuestionCircleIcon` from `@amerfathullah/myds-react/icon`, as the opening one does. The Props table gives `delayDuration`'s default as `200`, in milliseconds, which is what MYDS's `Tooltip` sets; it gave Radix's own default. The TooltipTrigger section links to Radix's Trigger reference instead of its Content one.

  The English page names `defaultOpen` correctly. The Malay page's `container` description names `TooltipContent`, not a part that doesn't exist, and its "Penempatan Tooltip" section now sits under "Contoh-contoh", as on the English page. Misspellings and an English "and" in the Malay text are corrected too.

- Updated dependencies [e9f3022]
- Updated dependencies [095eb25]
- Updated dependencies [248a593]
- Updated dependencies [bac8dd2]
- Updated dependencies [61e0580]
- Updated dependencies [c06b8d2]
- Updated dependencies [9a19da4]
- Updated dependencies [8166794]
- Updated dependencies [337ddbe]
- Updated dependencies [f14d40f]
- Updated dependencies [3c79a46]
- Updated dependencies [0a12ff0]
- Updated dependencies [9377211]
- Updated dependencies [8b4f54a]
- Updated dependencies [c457555]
- Updated dependencies [40ae1bc]
- Updated dependencies [6846b4f]
- Updated dependencies [94e4e68]
- Updated dependencies [1155e74]
- Updated dependencies [73ae476]
- Updated dependencies [0f54355]
- Updated dependencies [d46a8a7]
- Updated dependencies [c1736f0]
- Updated dependencies [01e7c41]
- Updated dependencies [9859bd4]
- Updated dependencies [f6d8bf8]
- Updated dependencies [d7f56c1]
- Updated dependencies [5188b32]
- Updated dependencies [b524c9a]
- Updated dependencies [c7723da]
- Updated dependencies [e62a54d]
- Updated dependencies [4373f7b]
- Updated dependencies [abad11c]
- Updated dependencies [7deeb05]
- Updated dependencies [adc33c5]
- Updated dependencies [675059f]
- Updated dependencies [2d7ae32]
- Updated dependencies [a350f9b]
- Updated dependencies [63af946]
- Updated dependencies [9472d1b]
- Updated dependencies [91f81f3]
- Updated dependencies [697b46f]
- Updated dependencies [b4a959f]
- Updated dependencies [f6715a0]
- Updated dependencies [8e41f09]
- Updated dependencies [23c9bc0]
- Updated dependencies [adaef1d]
- Updated dependencies [6e96b86]
- Updated dependencies [1afbb83]
- Updated dependencies [9cc1a9f]
- Updated dependencies [fd7d814]
- Updated dependencies [496cf6e]
- Updated dependencies [e86676d]
- Updated dependencies [ff4c2e4]
- Updated dependencies [db9cc57]
- Updated dependencies [59fd000]
- Updated dependencies [b7d15c7]
- Updated dependencies [02b360f]
- Updated dependencies [3cd435e]
- Updated dependencies [bd661d3]
- Updated dependencies [ac62af1]
- Updated dependencies [dcd87e7]
- Updated dependencies [9f05052]
- Updated dependencies [32b909c]
- Updated dependencies [2ad3972]
- Updated dependencies [6e3979f]
- Updated dependencies [f60b247]
- Updated dependencies [3466600]
- Updated dependencies [ba3756f]
- Updated dependencies [ce3c779]
- Updated dependencies [4821ac8]
- Updated dependencies [5808095]
- Updated dependencies [5ebd36d]
- Updated dependencies [48c1ad8]
- Updated dependencies [21c632d]
- Updated dependencies [7dfcd6d]
- Updated dependencies [75f291e]
- Updated dependencies [3de9527]
- Updated dependencies [efe0620]
- Updated dependencies [ee02243]
- Updated dependencies [747ea47]
- Updated dependencies [2e872fb]
- Updated dependencies [a0d594f]
- Updated dependencies [780f859]
- Updated dependencies [5f219bc]
- Updated dependencies [0e682dc]
- Updated dependencies [0f2e20c]
- Updated dependencies [032f281]
- Updated dependencies [46d3d9e]
- Updated dependencies [3d924cc]
- Updated dependencies [8a69b5f]
- Updated dependencies [a8f4788]
- Updated dependencies [a4c05a6]
- Updated dependencies [737eea1]
- Updated dependencies [6d0d3b0]
- Updated dependencies [73321a8]
- Updated dependencies [b9b03c8]
- Updated dependencies [4d9f843]
- Updated dependencies [17d368c]
- Updated dependencies [499cf29]
- Updated dependencies [dcb4409]
- Updated dependencies [626d987]
- Updated dependencies [ef48a3a]
- Updated dependencies [1e26a74]
- Updated dependencies [1afef8a]
- Updated dependencies [62a7514]
- Updated dependencies [a47cd61]
- Updated dependencies [b47ddb6]
- Updated dependencies [93d642c]
- Updated dependencies [f8bf6ca]
- Updated dependencies [5188b32]
- Updated dependencies [594485a]
- Updated dependencies [099bc3a]
- Updated dependencies [09a9ad2]
- Updated dependencies [fbfd2e0]
- Updated dependencies [65815bd]
- Updated dependencies [5e75405]
- Updated dependencies [193d8b1]
- Updated dependencies [be02fd4]
- Updated dependencies [eb4591b]
- Updated dependencies [2f1dcbd]
- Updated dependencies [5fd6cd3]
- Updated dependencies [d0aed3a]
- Updated dependencies [5b65fd4]
- Updated dependencies [dead670]
- Updated dependencies [a8f4788]
- Updated dependencies [cffb31d]
- Updated dependencies [7baa1a2]
- Updated dependencies [c87bdef]
- Updated dependencies [ee9b229]
- Updated dependencies [5e57344]
- Updated dependencies [75be647]
- Updated dependencies [65d5194]
- Updated dependencies [e0f307d]
- Updated dependencies [1b25edc]
- Updated dependencies [f60f853]
- Updated dependencies [f73a96d]
- Updated dependencies [5fbf505]
- Updated dependencies [2c25201]
- Updated dependencies [6591296]
- Updated dependencies [dce477b]
- Updated dependencies [b38270e]
- Updated dependencies [5bfa2bc]
- Updated dependencies [62127ab]
- Updated dependencies [5b4bc2c]
- Updated dependencies [803fcb0]
- Updated dependencies [ba4baf7]
- Updated dependencies [f2a8536]
- Updated dependencies [548ec9d]
- Updated dependencies [016c018]
- Updated dependencies [40cf7ef]
- Updated dependencies [7b808b2]
- Updated dependencies [7be6695]
- Updated dependencies [bb329b5]
- Updated dependencies [c9fe45b]
- Updated dependencies [cae6623]
- Updated dependencies [df16338]
- Updated dependencies [a5002a3]
- Updated dependencies [b72f44b]
- Updated dependencies [0f1a7ca]
- Updated dependencies [3b1c9d5]
- Updated dependencies [73ac5f4]
- Updated dependencies [cda3853]
- Updated dependencies [6e2ff6c]
- Updated dependencies [ee5dd92]
- Updated dependencies [4877613]
- Updated dependencies [fa92e36]
- Updated dependencies [2868dd6]
- Updated dependencies [ba86cf6]
- Updated dependencies [5057e46]
- Updated dependencies [ed151c9]
- Updated dependencies [93e922c]
- Updated dependencies [0efbfe7]
- Updated dependencies [13079dd]
- Updated dependencies [211e3e0]
- Updated dependencies [3935cb9]
- Updated dependencies [07246f7]
- Updated dependencies [0752301]
- Updated dependencies [6efd81b]
- Updated dependencies [3cc1318]
- Updated dependencies [4667648]
- Updated dependencies [0868970]
- Updated dependencies [80936a8]
  - @amerfathullah/myds-react@2.1.0
  - @amerfathullah/myds-style@2.1.0

## 1.0.4

### Patch Changes

- Updated dependencies [e8bc6e6]
  - @amerfathullah/myds-react@2.0.1
  - @amerfathullah/myds-style@2.0.1

## 1.0.3

### Patch Changes

- b6abdbc: upgrade `next` to 14.2.35 for security fixes backported to Next.js 14
- fca197a: Add `TimeField` (`@amerfathullah/myds-react/time-field`), a native `<input type="time">` that matches `DateField` in every size and state, with a decorative clock icon. `step` (seconds) defaults to `60`, so it shows hours and minutes; 12/24-hour display follows the user's locale. It renders no id of its own: name it with a `Label` (`htmlFor`). `ClockIcon` loses its unused Figma ids. The docs add a TimeField page (EN/MS) with a "Time slots" section showing the `Select` pattern for booking from fixed availability.
- 3f92068: Add `Skeleton` (`@amerfathullah/myds-react/skeleton`), a loading placeholder with a `shape` of `line` (default), `circle` or `block`. It is always `aria-hidden` and stops shimmering under `prefers-reduced-motion`, showing a flat `bg-black-100` fill. `TableSkeleton` is now a `line` Skeleton: its API and animated look are unchanged, and it gains the `aria-hidden` and reduced-motion behaviour.
- 382b4a5: `Footer` no longer breaks landmark and heading rules: it nests no complementary landmark, each link group is a navigation landmark named after its title, and a string group title is no longer a heading. The footer looks the same. `SiteInfo` and `SiteLinkGroup` render different elements, and their prop types change with them:

  - `SiteInfo` renders a `<div>` in place of an `<aside>`. Its props are `div` props, so its ref is an `HTMLDivElement`: a `RefObject<HTMLElement>` no longer type-checks. Update CSS or tests that select the `aside`.
  - `SiteLinkGroup` renders one `<nav>` holding the title and the links, in place of a `<div>` wrapping the title and a `<nav>`. Its props are `nav` props, so its ref is an `HTMLElement`. Props, `className` and `ref` apply to the `<nav>` only; they used to land on both elements, which duplicated an `id` or `aria-label`. `className` no longer reaches the grid that lays out the links.
  - A string `groupTitle` renders as text (a `<div>`) in place of an `<h6>`, and names the group's `<nav>` through `aria-labelledby`, unless you pass an `aria-label`. Give each group a distinct title, so each navigation landmark has a unique name. To keep a heading, pass your own element as `groupTitle` and name the navigation yourself, e.g. `groupTitle={<h2 id="services-title">Services</h2>}` with `aria-labelledby="services-title"`.

  The docs Footer page (EN/MS) describes the new elements and gives each example link group its own title.

- b34ece5: `ThemeSwitch` with `as="select"` now gives its trigger an accessible name, so screen readers announce "Theme" followed by the current theme instead of an unnamed combobox. Set the new `selectLabel` prop to name it in your site's language, for example `selectLabel="Tema"`. The toggle form is unchanged and still takes its name from the current theme's `label`. The docs (EN/MS) document `selectLabel`.
- eb696b5: Remove the "transistory assistance" (HTML/CSS) section from the developer docs: its EN/MS pages and nav entries, the `ta-preview` public assets and the `IframeThemePreview` component. Per ADR-0003, MYDS ships React on the Tailwind preset only. The Installation page (EN/MS) now has a "Not Using React?" note pointing other stacks to the Tailwind preset and DESIGN.md.
- 56b9af8: Load MYDS through the Tailwind 4 `@amerfathullah/myds-style` import. The docs and standard sites drop `@config`, their `tailwind.config.ts` and their own Fumadocs colour mapping for `@amerfathullah/myds-style/fumadocs.css`, and the placeholder and button-cursor defaults now come from the package's preflight additions. Storybook moves from Tailwind 3 to Tailwind 4 through `@tailwindcss/vite`. The docs' Style Configuration page (EN/MS) shows the Tailwind 4 setup.
- 839fbb4: MYDS is now published as `@amerfathullah/myds-react` and `@amerfathullah/myds-style`, continuing `@govtechmy/myds-*` 1.x under names this repository can publish. The migration guide's first step covers the switch. The docs, standard site and Storybook import the new names, and the docs installation pages install them.
- 2481545: `DateField` no longer renders a hardcoded `id="date-field"`; its calendar icon is now decorative (`aria-hidden`) and no longer adds an English-only "Select date" to the input's accessible name. Name the field with a `Label` (`htmlFor`) and pass the matching `id`. If you targeted `#date-field` (e.g. `<label htmlFor="date-field">`), pass `id="date-field"` explicitly.
- 327d985: Move the docs and standard sites to Next.js 16, React 19, Fumadocs 16 (fumadocs-mdx 15) and Tailwind 4, with every other dependency on its latest stable release. Locale routing runs in `proxy.ts`, route `params` are awaited, search is per locale, and the standard site now lints with ESLint. Each site's `app/global.css` is the Tailwind 4 entry point: it loads the MYDS v1 preset through `@config`, maps the former `preset_fumadocs` colours onto Fumadocs 16's theme variables, and scans `@amerfathullah/myds-react` with `@source`. Google Fonts load from `<link>` tags, since Turbopack drops remote CSS imports. Fumadocs `<Tabs items>` in MDX no longer pass `defaultValue`: Fumadocs 13 ignored it, and Fumadocs 16 would select no tab.
- bf2e232: Replace the "Work In Progress" Contact Us template page (EN/MS) with the full template from [upstream PR #346](https://redirect.github.com/govtechmy/myds/pull/346): a live `ContactUsTemplate` preview, copyable code importing only from `@amerfathullah/myds-react/*`, anatomy and customisation notes. The template's styling now uses MYDS tokens (`otl-*` outlines, `bg-*` surfaces, `txt-*` text, `text-body-*` and `font-heading` with `text-heading-*`, `shadow-card`) in place of class names Tailwind never generated. The Malay Login page is titled "Log Masuk", and the Malay Forgot Password page says "lupa kata laluan" throughout. The docs Tailwind config now scans `templates/`.
- Updated dependencies [fca197a]
- Updated dependencies [3f92068]
- Updated dependencies [382b4a5]
- Updated dependencies [b34ece5]
- Updated dependencies [56b9af8]
- Updated dependencies [56b9af8]
- Updated dependencies [839fbb4]
- Updated dependencies [2481545]
- Updated dependencies [f488281]
- Updated dependencies [f488281]
- Updated dependencies [d9b8018]
  - @amerfathullah/myds-react@2.0.0
  - @amerfathullah/myds-style@2.0.0

## 1.0.2

### Patch Changes

- 4259c83: standardise `Masthead`, `Navbar` and container padding
- Updated dependencies [4259c83]
  - @govtechmy/myds-react@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies [2673812]
  - @govtechmy/myds-react@1.0.1

## 1.0.0

### Major Changes

- :q
- Fix patch tailwind
- ee2d39a: :q

### Patch Changes

- Updated dependencies
- Updated dependencies
- Updated dependencies [ee2d39a]
  - @govtechmy/myds-react@1.0.0
  - @govtechmy/myds-style@1.0.0

## 0.0.26

### Patch Changes

- a408a73: UI:Icon Docs - Fix: Hover did not display copy icon
- 9f5f069: Fix: Bug - Wrong timeline order in "Our Plan" while in portrait (mobile) bug
- Updated dependencies [d2e231e]
  - @govtechmy/myds-react@0.0.24

## 0.0.25

### Patch Changes

- Updated dependencies [348f449]
  - @govtechmy/myds-react@0.0.23

## 0.0.24

### Patch Changes

- 0396a22: adding icon docs
- Updated dependencies [c6a904f]
  - @govtechmy/myds-react@0.0.22
  - @govtechmy/myds-style@0.0.10

## 0.0.23

### Patch Changes

- Updated dependencies [e71f6dc]
  - @govtechmy/myds-react@0.0.21

## 0.0.22

### Patch Changes

- d92931f: Added accessibility testing docs, and fix linting issues.
- Updated dependencies [d92931f]
- Updated dependencies [d897cd3]
  - @govtechmy/myds-react@0.0.20

## 0.0.21

### Patch Changes

- Updated dependencies [02810f0]
- Updated dependencies [fe0b3be]
- Updated dependencies [b73a362]
  - @govtechmy/myds-react@0.0.19

## 0.0.20

### Patch Changes

- Updated dependencies [2558fb8]
  - @govtechmy/myds-react@0.0.18
  - @govtechmy/myds-style@0.0.9

## 0.0.19

### Patch Changes

- Updated dependencies [1ae118c]
- Updated dependencies [6fe6aa7]
- Updated dependencies [8ec3c92]
- Updated dependencies [2f311ad]
- Updated dependencies [105565f]
- Updated dependencies [263f775]
  - @govtechmy/myds-react@0.0.17
  - @govtechmy/myds-style@0.0.8

## 0.0.18

### Patch Changes

- 27d8b4a: Improve the accessibility of the landing page.
- Updated dependencies [07e9ffb]
  - @govtechmy/myds-react@0.0.16
  - @govtechmy/myds-style@0.0.7

## 0.0.17

### Patch Changes

- 8e8d0d9: Modify Footer docs to reflect the latest change.
- 3dd63a8: Added usePagination hook docs
- 21dd39c: Added useToast hook docs
- Updated dependencies [9d51bae]
- Updated dependencies [353589f]
  - @govtechmy/myds-react@0.0.15
  - @govtechmy/myds-style@0.0.6

## 0.0.16

### Patch Changes

- 43a94da: Added Accessibility guide for Developers
- Updated dependencies [7964da7]
  - @govtechmy/myds-style@0.0.5

## 0.0.15

### Patch Changes

- Updated dependencies [4ce2d50]
  - @govtechmy/myds-react@0.0.14

## 0.0.14

### Patch Changes

- e267c3c: Added docs for Design > Motion
- Updated dependencies [40b8a2b]
- Updated dependencies [d4ed3ec]
  - @govtechmy/myds-react@0.0.13

## 0.0.13

### Patch Changes

- 7eeb60d: Added ThemeSwitch docs
- Updated dependencies [7eeb60d]
- Updated dependencies [57bebb9]
  - @govtechmy/myds-react@0.0.12

## 0.0.12

### Patch Changes

- Updated dependencies [6ddcc13]
- Updated dependencies [6ddcc13]
- Updated dependencies [6956a40]
  - @govtechmy/myds-style@0.0.4
  - @govtechmy/myds-react@0.0.11

## 0.0.11

### Patch Changes

- Updated dependencies [1f49811]
  - @govtechmy/myds-react@0.0.10

## 0.0.10

### Patch Changes

- Updated dependencies [f50b423]
- Updated dependencies [2f6d05d]
  - @govtechmy/myds-react@0.0.9

## 0.0.9

### Patch Changes

- a61fba9: Add `hideClose` prop to DialogBody
- Updated dependencies [a61fba9]
- Updated dependencies [26ed81e]
- Updated dependencies [c45e030]
  - @govtechmy/myds-react@0.0.8

## 0.0.8

### Patch Changes

- c813d43: Added documentation in English and Bahasa Melayu for Pagination component.
- Updated dependencies [3d24986]
  - @govtechmy/myds-react@0.0.7

## 0.0.7

### Patch Changes

- 585e752: Added documentation for Tooltip.
- 2a8476b: Add CONTRIBUTING.md and update installation docs
- Updated dependencies [c309fd9]
- Updated dependencies [3c99cca]
  - @govtechmy/myds-react@0.0.6

## 0.0.6

### Patch Changes

- 6308c64: Add docs for `Radio` component
- d7d6d2c: Added documentation for Tabs component for both langugages.
- 066de70: Add docs for SearchBar
- 41d207f: Add docs for `InputOTP` component
- Updated dependencies [475d3c6]
- Updated dependencies [2c925c1]
- Updated dependencies [2efcf8e]
- Updated dependencies [3535a3d]
  - @govtechmy/myds-react@0.0.5

## 0.0.5

### Patch Changes

- 6e4317e: Documentation for Dialog & Alert Dialog
- 8a0cb3b: Add CalloutClose wrapper component
- c0f469a: DropdownTrigger converted to full wrapper
  Documentation for Dropdown
- Updated dependencies [1a9e476]
- Updated dependencies [6181ab0]
- Updated dependencies [650a846]
- Updated dependencies [7711524]
- Updated dependencies [6e4317e]
- Updated dependencies [3495d7f]
- Updated dependencies [0903c8f]
- Updated dependencies [6e4317e]
- Updated dependencies [8a0cb3b]
- Updated dependencies [c0f469a]
- Updated dependencies [6e4317e]
  - @govtechmy/myds-react@0.0.4

## 0.0.4

### Patch Changes

- Updated dependencies [a973f87]
- Updated dependencies [a973f87]
  - @govtechmy/myds-react@0.0.3

## 0.0.3

### Patch Changes

- Updated dependencies [97ed561]
  - @govtechmy/myds-style@0.0.3

## 0.0.2

### Patch Changes

- Updated dependencies [23aa39e]
- Updated dependencies [23aa39e]
  - @govtechmy/myds-react@0.0.2
  - @govtechmy/myds-style@0.0.2

## 0.0.1

### Patch Changes

- Updated dependencies [eeb6bd4]
  - @govtechmy/myds-style@0.0.1
  - @govtechmy/myds-react@0.0.1

## 0.0.1-beta.0

### Patch Changes

- Updated dependencies
  - @govtechmy/myds-style@0.0.1-beta.0
  - @govtechmy/myds-react@0.0.1-beta.0
