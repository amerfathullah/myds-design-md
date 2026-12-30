# @amerfathullah/myds-style

## 2.5.0

### Minor Changes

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

## 2.4.0

### Minor Changes

- 9cbf499: Add the components that the design guideline has and the library lacked. Upgrade both packages together, as the new components use the preset's new classes.

  - **`Backlink`**: a link to the page before this one, or the one above it.
  - **`CharacterCount`**: a text area that tells people how many characters they have left.
  - **`Details`**: one short explanation that people open.
  - **`FileUpload`** and **`FilePreview`**: lets people choose files, checks their types and sizes, and lists them.
  - **`InsetText`** and **`BlockQuote`**: text set apart from what's around it, and a quote.
  - **`Panel`**: a filled box for the one thing a page is there to say, such as that an application was received.
  - **`PasswordInput`**: a field for a password, with a button that shows it.
  - **`TaskList`**: the tasks people have to complete, each with its status.
  - **`WysiwygEditor`**: a field for text with headings, lists and links. Its value is HTML.

  Each has its own entry, such as `@amerfathullah/myds-react/backlink`, and a page in the docs. The editor uses ProseMirror, so installing the package also installs seven `prosemirror-*` packages. An app only loads them where it imports `@amerfathullah/myds-react/wysiwyg-editor`.

- 9a7252d: The preset now has classes for the parts of the design guideline's foundations that it lacked. Upgrade both packages together.

  **The change you're most likely to see: `<h1>` to `<h6>` are now Poppins,** as the guideline asks of page headers and section titles, under the Tailwind import and `full.css` alike. They took the page's font. If your headings have `font-heading`, nothing changes. To keep one in Inter, add `font-body` to it; to keep them all, add `@layer base { h1, h2, h3, h4, h5, h6 { font-family: inherit; } }` after the import. With the Tailwind import, load Poppins as well as Inter. The library's own titles, such as an accordion's, stay in Inter.

  **New classes**

  - **`rich-text`** sets the guideline's Rich Text Format scale on an article's headings, paragraphs, lists, quotes and links. Each size is a class too: `text-rich-h1` to `text-rich-h6`, and `text-rich-p`.
  - **`tablet:` and `desktop:`** are the guideline's tiers, at 768px and 1024px, the same as Tailwind's `md:` and `lg:`. `max-tablet:` is mobile alone.
  - **`page-container` and `page-grid`** are the 12-8-4 grid, and `max-w-content`, `max-w-article` and `max-w-media` its container widths: 1280px, 640px and 740px.
  - **`motion-[type]-[duration]`** are the guideline's motion tokens: `easeoutback.medium` is `motion-easeoutback-medium`, and `easeout.1000` is `motion-easeout-1000`. `motion-instant` is no transition. `duration-short`, `duration-medium` and `duration-long` are the durations alone.

  If your own `@theme` already names a `tablet` or `desktop` breakpoint, or a `content`, `article` or `media` container, yours still wins.

## 2.3.0

### Minor Changes

- 32da2a6: The rest of the design guideline's type scale and its easings have tokens, and a Dialog can be wide enough for a form.

  - **Type sizes:** `text-heading-3xs` (16/24, for `<h5>`), `text-heading-4xs` (14/20, for `<h6>`), `text-body-2xs` (10/12), `text-body-2xl` (24/32), `text-body-3xl` (30/38), `text-body-4xl` (36/44), `text-body-5xl` (48/60) and `text-body-6xl` (60/72). `full.css` has them all.
  - **Easings:** `ease-easeout`, cubic-bezier(0, 0, 0.58, 1), and `ease-easeoutback`, cubic-bezier(0.4, 1.4, 0.2, 1). Tailwind's `ease-linear` is already the guideline's `linear`.
  - **`size` on DialogBody:** `large` takes a dialog up to 800px, for a form. `default` stops at 512px, as before.

  `clx` from `@amerfathullah/myds-react/utils` knows the new classes, so the later of two sizes or easings wins.

### Patch Changes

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

## 2.2.0

### Minor Changes

- 89b98c7: The preset now has a class for every colour token its themes define, and `font-mono` names only fonts that can load.

  - **`bg-black-600` and `bg-black-950` have classes,** such as `bg-bg-black-600` and `border-bg-black-950`. The design guideline lists both tokens and both themes already defined them, but the preset generated nothing for them. `bg-black-600` is `gray-600` in light and `gray-400` in dark; `bg-black-950` is `gray-950` in light and `white` in dark. No component uses them.
  - **`font-mono` no longer names Roboto Mono,** which neither `full.css` nor the Tailwind import ever loaded. Text in it, and in `<code>`, `<pre>` and the like, which take the same font, is now in the system's own monospace font everywhere. It changes only where the reader has Roboto Mono installed or your page loads it. If yours does, set `--font-mono` in your own `@theme` to keep it.

  Five outline tokens that were commented out in `light.css` and `dark.css`, such as `otl-gray-600-20`, are gone. They never had an effect.

  DESIGN.md no longer lists any Defects. It now records two places where the library's colours differ from the guideline's, `txt-danger` and `txt-black-disabled` in light, and the docs (EN/MS) say how to name a Spinner.

## 2.1.1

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

## 2.1.0

### Minor Changes

- e9f3022: **Upgrading from 2.0.x: start here.** This entry sums up what in 2.1.0 is most likely to need a change in your code. The entries below have the details, many with an "If you upgrade" list of their own.

  **Upgrade both packages together.** `@amerfathullah/myds-react` 2.1.0 needs `@amerfathullah/myds-style` 2.1.0 or newer. Its components use classes and a colour token, `fr-gap`, that older versions don't have, so with one of those a focused `primary-fill` button can show a white band in the dark theme. Your package manager doesn't warn about this.

  ```sh
  npm install @amerfathullah/myds-react@^2.1.0 @amerfathullah/myds-style@^2.1.0
  ```

  **Code TypeScript may now reject.** No export was removed.

  - `children` and `asChild` on Checkbox and RadioButton. Neither ever worked. Put the text in a label.
  - `asChild` on SearchBarInput. Remove it.
  - An `aria-label` or `aria-labelledby` on DataTable that isn't a string.

  **Tests and CSS that select by role or name.**

  - AlertDialog is now `role="alertdialog"`, Callout is `role="note"`, and CookieBanner is a region instead of a dialog.
  - BreadcrumbPage is plain text. Select it by `[aria-current="page"]`, not as a link.
  - A switch is now its `<input type="checkbox" role="switch">`, so read `checked`, not `aria-checked`.
  - The Navbar's menu button is named "Menu" by default, whether the menu is open or closed, and the Masthead's trigger is named by its own text.
  - Status icons and the icons inside controls are hidden from screen readers, so tests no longer find them as images.

  **Behaviour to check.**

  - **Switch names.** A switch has no default name any more. Name each one with a `<Label htmlFor>` or an `aria-label`.
  - **Announcements.** A Callout is no longer announced when it appears, unless you pass `role="alert"`. Only error toasts interrupt the screen reader.
  - **Handlers that now run twice.** Remove your own call if your `onClick` on a Pagination part calls `onPageChange`, or if your `onClick` on CalloutClose dismisses the callout.
  - **Select.** A `value` or `open` that you never update now stays as it is. Use `defaultValue` or `defaultOpen` for a starting value.
  - **Dialogs.** `onDismiss` now also runs on Escape.
  - **Toasts.** A `duration` you set on ToastProvider now takes effect.

  **What looks different.**

  - Focus rings are darker in the light theme and lighter in the dark one, and buttons and other controls you don't type into show them on keyboard focus only. Your own `fr-*` utilities take the new colours too. To override a component's ring, use `focus-visible:`, not `focus:`.
  - The Tailwind import now sets smooth scrolling and a 65px `scroll-padding-top` on `html`, as `full.css` did. Without the MYDS Navbar, set `html { scroll-padding-top: 0 }`.
  - From 768px up, CookieBanner sits in the bottom-left corner of the window.

- efe0620: A focused filled control now draws its focus ring 2px wide, outside a 2px band in a new token, `fr-gap`, so the ring no longer merges into the fill. The opaque `fr-primary` ring sat close to a fill's colour: 1.30:1 against a `primary-fill` button's `primary-600` in light and 2.59:1 in dark, and 1.00:1 against its hover fill, `primary-700`, in light, so a focused, hovered button just looked 3px bigger.

  - **`fr-gap`** is `white` (`#FFFFFF`) in light and `black` (`#000000`) in dark. It contrasts at least 3:1 with every fill it touches, at rest and hovered: 4.83:1 or more in light and 3.13:1 or more in dark. The ring is 6.70:1 against it in light and 10.51:1 in dark.
  - **Which controls.** `primary-fill` and `danger-fill` Buttons, and everything that renders one, such as the large SearchBar's search button; checked and indeterminate Checkboxes, DataTable's included; checked Radios and DataTable's checked radio; the checked Switch; and the Calendar's selected day, range start and end, and selected month and year, in DatePicker and DateRangePicker too. The band shows only while the control has keyboard focus and is filled, and `danger-fill`'s ring stays `fr-primary`. Every other ring is unchanged: 3px, with no band.
  - **Size.** The band and ring reach 4px out, 1px more than the 3px ring, which still fits DataTable's selection cells, a Select's footer and the SearchBar's padding.
  - **Around the control.** In light the band is the page's white. In dark it is 1.19:1 against the page and 1.25:1 on a dialog, so it shows as a faint halo on surfaces other than the page.
  - **Forced colours** are unchanged. The band is a box-shadow, like the ring, so a focused control still shows a 2px outline instead.
  - **The Calendar's previous and next buttons** now render as `default-outline` Buttons, where they took that look from their class names over Button's default `primary-fill`. They look the same, and keep the 3px ring with no band.

  **If you set focus styles yourself:**

  - A ring width you pass to a filled Button, such as `focus-visible:ring-3`, now sits outside the 2px band. Add `focus-visible:ring-offset-0` to drop the band.
  - On a control of your own that fills, draw the ring the same way, behind its focus variant, and behind the state that fills it where a state does, such as `focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-fr-gap`. Don't leave a `ring-offset-*` width bare, because `shadow-button` then draws the band at rest, and don't leave out `ring-offset-fr-gap`, because Tailwind colours an offset white, which in dark is a white band.

  `full.css` in `@amerfathullah/myds-style` carries the new classes, and the preset's `fr-gap` utilities, such as `ring-offset-fr-gap`, `bg-fr-gap` and `border-fr-gap`, are new.

- 46d3d9e: The Tailwind import now sets the scroll, focus and underline rules that only `full.css` had, so both entries render the same. `full.css`, which imports it, has each of these rules once and adds only the fonts and its box-sizing pair (`border-box` on `html`, `inherit` on every element), which stays out of the import.

  **With the Tailwind import, you now get:**

  - `scroll-padding-top: 65px` on `html`, so an in-page link's target, the SkipLink's included, lands below the 64px sticky Navbar instead of under it. The value doesn't change with the breakpoint: below `md:` the Navbar is 56px, so targets land 9px lower than they need to.
  - Smooth scrolling (`scroll-behavior: smooth` on `html`), unless the user prefers reduced motion. Under `prefers-reduced-motion: reduce`, in-page links jump.
  - No outline when focus isn't `:focus-visible`, as after a mouse click on a button or link. That hides an outline-width utility's outline too, such as `focus:outline-[3px]`, after a click; keyboard focus still shows it. An outline whose style a utility sets, such as `focus:outline-solid`, still shows on a click. The rule doesn't use `@apply`, so the import still compiles under `@import "tailwindcss" prefix(…)`.
  - `text-underline-position: from-font` on `underline` and its Tailwind variants, such as `hover:underline` and `focus-visible:underline`. Nothing is generated when your sources don't use `underline`.

  **`full.css` changes too:**

  - Smooth scrolling now respects reduced motion.
  - `hover:underline` and `focus-visible:underline` now get `from-font`, as `underline` already did.
  - `underline` no longer resets the decoration's style, thickness or colour, because it no longer sets the `text-decoration` shorthand. `decoration-*` utilities on an underlined element now apply, and a Link that isn't `primary` takes its parent's decoration, through `decoration-inherit` and the `text-decoration: inherit` that preflight gives links.

  **Opting out of the scroll padding.** In an app without the MYDS Navbar, or whose headings carry their own scroll margin (Fumadocs headings have `scroll-m-28`), the 65px adds to that margin. Set `html { scroll-padding-top: 0 }` in your stylesheet, or, with the Tailwind import, put `scroll-pt-0` on `<html>`.

  **Next.js App Router.** Put `data-scroll-behavior="smooth"` on `<html>`, so that moving to another page jumps to its top instead of scrolling there smoothly.

  **Remove the rule you added by hand.** If you followed the old advice and added `html { scroll-behavior: smooth; scroll-padding-top: 65px; }` to your own stylesheet, delete it. MYDS now sets both, and your copy would keep smooth scrolling on under reduced motion.

- 737eea1: Input and TextArea now take an `invalid` prop, as DateField and TimeField do, so a field that fails validation can show it. `invalid` sets the native element's `aria-invalid`, and the error styling follows `aria-invalid="true"`, so an `aria-invalid` you pass yourself, as form libraries do, overrides `invalid`: `<Input aria-invalid />` looks invalid, and `<Input invalid aria-invalid={false} />` looks valid. An invalid field has a `bg-danger-600` border, which it keeps while focused, and shows its 3px `fr-danger` ring only then. On Input only the editable field turns red: the border around its addons stays as it is, and `InputAddon` and `InputIcon` keep their colours. `invalid` takes `boolean | null`; omitted, `false` or `null`, the field looks as before. A border class you added to show an error, such as `border-danger-600` on Input, which lands on the wrapper, doesn't re-theme and sets no `aria-invalid`, can go. `full.css` in `@amerfathullah/myds-style` carries the new classes.
- 73321a8: Label now takes a `disabled` prop, so a Label beside a disabled field can show it. Label used to dim only after a disabled sibling marked `peer`, or inside a disabled ancestor marked `group`, and no library field is either, so a Label beside a disabled Input, TextArea, DateField, TimeField, Select or Checkbox kept its `txt-black-700` colour. `disabled` sets the rendered element's `data-disabled`, and the disabled styling, `txt-black-disabled` text with a `not-allowed` cursor, follows `data-disabled="true"`, so it doesn't depend on where the field sits: before it, after it or in another wrapper. A `data-disabled` you pass yourself overrides `disabled`. Label disables nothing, so pass `disabled` to the Label and to the field: `<Label htmlFor="name" disabled>` beside `<Input id="name" disabled />`. `disabled` takes `boolean | null`; omitted, `false` or `null`, the Label looks as before. It never reaches the element as a native `disabled`, with or without `asChild`. Label still dims inside a `<fieldset disabled className="group">`. Once the Label takes `disabled`, a `text-txt-black-disabled` class or a `peer` class added as a workaround can go. `full.css` in `@amerfathullah/myds-style` carries the new classes.
- 099bc3a: The focus ring tokens, `fr-primary` and `fr-danger`, are now opaque, so a focus ring contrasts at least 3:1 with the surface around it, as WCAG's SC 1.4.11 (Non-text Contrast) asks of a focus indicator. At 40% alpha they were 1.28:1 to 1.37:1 against the page, so keyboard users with low vision could hardly see where focus was.

  - **`fr-primary`** is `primary-700` (`#1D4ED8`) in light, where it was `primary-300` @ 40%, and `primary-300` (`#96B7FF`) in dark, where it was `primary-700` @ 40%.
  - **`fr-danger`** is `danger-700` (`#B91C1C`) in light, where it was `danger-300` @ 40%, and `danger-300` (`#FCA5A5`) in dark, where it was `danger-700` @ 40%.

  These are the primitives the `bg-primary-700` and `bg-danger-700` tokens (`bg-bg-primary-700`, `bg-bg-danger-700`) use in each theme. Against the page (`bg-white`), `fr-primary` is now 6.70:1 in light and 8.87:1 in dark, and `fr-danger` 6.47:1 and 9.33:1. Against the other surfaces a ring sits on, such as dialogs, callouts, the calendar's range cells and the Masthead trigger's fill, both stay at 5.10:1 or more.

  Every MYDS focus ring changes colour. Which controls draw it doesn't change, but Button and the other controls you don't type into now draw it on keyboard focus only; see that entry. A filled control also draws its ring outside a band in the new `fr-gap` token; see that entry.

  **Your own `fr-*` utilities change too.** Anything you write with an `fr-*` token takes the new colour with no code change: `ring-fr-primary`, `bg-fr-primary`, `text-fr-danger`, `border-fr-danger`, `outline-fr-primary` and so on. An opacity modifier now takes its share of an opaque colour, not of a 40% one: `ring-fr-primary/50` in light is `primary-700` @ 50%, where it was `primary-300` @ 20%.

  **On a filled control, the opaque ring would sit close to the fill's colour:** a `primary-fill` button's `primary-600` is 1.30:1 against it in light and 2.59:1 in dark. So a filled control draws it outside a 2px `fr-gap` band, which separates it from the fill; see the `fr-gap` entry.

  `full.css` carries the new values.

- f73a96d: SearchBar now has a hover state, as the design guideline asks. Pointing at the bar's input container turns its border from `bg-black-500` to `bg-black-700`, in every size and in both themes, so pointer users get feedback before they click. It's a semantic token, so it re-themes in the dark theme. Focus still wins: a bar whose input has focus keeps its `otl-primary-300` border and ring while hovered. Nothing else changes on hover, and SearchBar's props are the same. A `hover:` border class you added to the bar yourself can go. `full.css` in `@amerfathullah/myds-style` carries the new class.

### Patch Changes

- 095eb25: AccordionTrigger's disabled look now follows its own button's `:disabled`. It took `txt-black-disabled` text, a not-allowed cursor, no hover underline and a dimmed chevron only from Radix's `data-disabled`, which only `disabled` on Accordion or AccordionItem sets. So a trigger disabled another way looked enabled, with a pointer and a hover underline, though a click didn't open it and Tab skipped it. It now looks disabled whatever disables it:

  - a `<fieldset disabled>` around the Accordion: plain, `group`, a plain fieldset nested in a disabled one, or one disabled after mount, even with `disabled={false}` on Accordion and AccordionItem. The enabled look comes back when the fieldset is enabled again;
  - `disabled` on AccordionTrigger alone;
  - an open trigger, whose text kept `txt-black-900` beside a dimmed chevron, with the props as well. It's now `txt-black-disabled`, as the `accordion-trigger-disabled` token says.

  An enabled trigger with a hand-passed `data-disabled` no longer looks disabled. No `group` around the Accordion dims an enabled trigger's chevron any more: it dimmed inside the open item of a disabled outer Accordion, or under any element marked `group` with `data-disabled`. An icon of your own in a trigger keeps its colour, and a `text-*` or `[&>svg]:text-*` class on the trigger still applies while it's enabled and gives way to the dim while it's disabled. Every trigger's `:disabled` state, click, Tab stop and accessible state are unchanged, and no prop type changes. A `disabled` you passed to an Accordion inside a disabled fieldset only for its look can go.

  `full.css` in `@amerfathullah/myds-style` gains `disabled:hover:no-underline`, `disabled:data-[state=open]:text-txt-black-disabled` and `[:disabled>&]:text-txt-black-disabled`, and loses `data-[disabled]:text-txt-black-disabled`, `data-[disabled]:hover:no-underline` and `group-data-[disabled]:text-txt-black-disabled`. `data-[disabled]:cursor-not-allowed` stays, for Dropdown.

- 3c79a46: The calendar in DatePicker and DateRangePicker now shows its marks under forced colours, as in Windows High Contrast. Every mark was a fill or a text colour, which forced colours replace, and every day, month and year drew the same box, so the picked day looked like any other. Under forced colours:

  - **The picked day and a range's start and end** are boxed. A range's middle days have a line above and below.
  - **Today** is underlined, picked or not.
  - **The month and year views** box the filled month or year, and underline the one that's open in the caption.
  - **Every other day, month and year** no longer has a box, except while hovered.

  In normal colours, every mark but today's looks the same as before. Today is underlined there too, as its own entry says.

  `full.css` in `@amerfathullah/myds-style` gains `forced-colors:[td:not(.selected)>&]:not-hover:border-[Canvas]`, `forced-colors:[.in-range_&]:not-hover:border-x-[Canvas]`, `forced-colors:[.in-range_&]:rounded-none`, `forced-colors:data-[selected=false]:not-hover:border-[Canvas]`, `forced-colors:underline`, `forced-colors:decoration-2` and `forced-colors:underline-offset-4`, and loses none.

- 0f54355: The calendar in DatePicker and DateRangePicker now marks today whether or not it's picked. Today was set apart only by its text colour, 2.02:1 from the other days' in light and 1.97:1 in dark, and it lost that once it was picked or inside a range.

  - **Today's number now has a 2px underline,** in its own colour. On an enabled day of the month shown, it contrasts at least 4.9:1 with what's behind it in both themes. It's the underline that forced colours draw, now in normal colours too. An unpicked today keeps its `txt-primary` text.
  - **A disabled today now looks disabled.** It kept its full `txt-primary` text, as if it could be picked. It's now `txt-black-disabled`, as other disabled days are, and so is its underline.
  - **Everything else looks the same as before:** other days, the month and year views, focus rings, forced colours and sizes.

  The design guideline's Date picker page (EN/MS) describes the underline.

  `full.css` in `@amerfathullah/myds-style` gains `[.today_&]:underline`, `[.today_&]:decoration-2`, `[.today_&]:underline-offset-4` and `[.today:not(.selected)_&]:not-disabled:not-aria-disabled:text-txt-primary`, and loses `[.today:not(.selected)_&]:text-txt-primary`.

- 5188b32: The chevrons of AccordionTrigger, MastheadTrigger and NavbarMenuDropdown now turn only while their own trigger is open (#431). They turned with any open ancestor that has the class `group`, so a closed trigger showed the "open" chevron: every closed item of an Accordion inside another's open item, and all three components inside an element of your own with `class="group"` and `data-state="open"`.

  An open trigger's chevron, and the time each takes to turn, are as they were. The triggers and AccordionItem keep their `group` class, so your own `group-*` classes inside them still work.

  `full.css` in `@amerfathullah/myds-style` gains `[[data-state=open]>&]:rotate-180` and loses `group-data-[state=open]:rotate-180` and `group-data-[state=closed]:rotate-0`, which only these chevrons used.

- c7723da: The preset now clears Tailwind's `drop-shadow-*` and `text-shadow-*` scales, as it already cleared `shadow-*` and `inset-shadow-*`. Their steps no longer generate any CSS: bare `drop-shadow`, `drop-shadow-xs` … `drop-shadow-2xl` and `text-shadow-2xs` … `text-shadow-lg`. They gave Tailwind's own shadows, which aren't part of MYDS's shadow scale.

  **If you use them in your own markup, that element loses its shadow.** Use `shadow-button`, `shadow-card` or `shadow-context-menu` instead.

  `drop-shadow-none`, `text-shadow-none`, shadow colours such as `drop-shadow-primary-600`, and arbitrary values such as `drop-shadow-[0_1px_2px_black]` still work. No MYDS component used these utilities, so components look the same.

- adc33c5: An unchecked Checkbox and Radio, and a Switch that's off, can now be seen in both themes. An empty box or circle was only an outline at 1.27:1 against the page in light and 1.19:1 in dark, and an off Switch only a track as faint.

  - **They now have a 1px `gray-500` border,** 5.28:1 against the page in light and 3.36:1 in dark. It is `bg-black-500`, and `bg-black-700` while hovered. A DataTable's row checkboxes and radios, and the checkboxes in a `multiple` Select's options, have it too. The Switch's track and thumb keep their colours.
  - **Everything else looks the same as before:** checked, indeterminate and disabled controls, focus rings, forced colours and sizes.
  - **To recolour the border,** pass Checkbox, RadioButton or ToggleThumb a border colour through `className`, such as `border-danger-600 hover:border-danger-700`. It applies while the control is enabled and unchecked. If your `className` already sets a border colour, note that a disabled Checkbox or RadioButton now keeps its faint border instead, and that without a `hover:` colour the hovered border is now `bg-black-700`, not `otl-gray-300`.
  - **This departs from the design guideline,** whose Checkbox, Radio and Switch images draw a fainter outline and track. DESIGN.md records it as a Divergence, and the guideline's Radio and Switch pages (EN/MS) describe the hovered border.

  `full.css` in `@amerfathullah/myds-style` gains `border-bg-black-500`, `hover:border-bg-black-700`, `disabled:border-otl-gray-200`, `disabled:hover:border-otl-gray-300`, `disabled:data-[state=unchecked]:border-otl-gray-200`, `disabled:data-[state=unchecked]:hover:border-otl-gray-300`, `has-[:disabled:not(:checked)]:border-otl-gray-200`, `has-[:disabled:not(:checked)]:hover:border-otl-gray-300`, `peer-disabled:border-transparent` and `peer-disabled:hover:border-transparent`, and loses nothing.

- 2d7ae32: The CookieBanner now shows where keyboard focus is when it opens from a control in the page. Opened with the keyboard, for example with Enter on a "Cookie settings" button, it moves focus to its section, as ADR-0009 asks, but the section drew no focus indicator, and the control that was pressed lost focus. So nothing on screen showed where focus had gone until the next Tab.

  - **Opened with the keyboard, the section now draws a 3px inset `fr-primary` ring** while it holds focus, inset as on the toast viewport. It goes once focus moves on, for example with Tab to the close cross.
  - **Opened with a click, or open on the page's load, it shows no ring,** as before: the ring is on `:focus-visible` only.
  - **Forced colours are unchanged:** the section draws no outline at rest and a 2px outline while it holds focus. In normal colours it still draws no browser outline.

  `full.css` in `@amerfathullah/myds-style` carries the new classes.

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

- 02b360f: DateRangePicker's `disabled={true}` now disables the whole picker, as DatePicker's does. It disabled every day in the calendars but left all four triggers enabled, so the From and To triggers looked enabled, took Tab focus, were announced as operable buttons, and each opened a calendar in which nothing could be picked: below `lg:`, a dialog with no close button. Now every trigger the picker renders takes native `disabled` and the `default-outline` Button's disabled look, Tab skips it, and a click, Enter or Space opens nothing. A disabled trigger keeps its text, its accessible name and its description. Its `From:` / `To:` prefix, always `txt-black-500` before, now takes `txt-black-disabled` whenever the trigger it sits in is `:disabled`, so it dims inside a `<fieldset disabled>` as well, where only the date used to dim. An enabled picker in the first `<legend>` of a `<fieldset disabled className="group">` keeps a `txt-black-500` prefix. Any other `disabled`, such as `{ before: date }`, a function or `false`, still leaves the triggers enabled, and the calendars disable the same days as before. So does an array of Matchers, unless it holds `true`: the entry for #231 covers those, which now disable the whole picker on both pickers. A `<fieldset disabled>` you wrapped around a DateRangePicker only to disable its triggers can go. `disabled` keeps its type, `Matcher | Matcher[]`, and its JSDoc on both pickers now says which values disable the whole picker and which only the days they match. `full.css` in `@amerfathullah/myds-style` carries the new class.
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

- 21c632d: Fields now have a border you can see: 5.28:1 against the page in light and 3.36:1 in dark, where it was 1.27:1 and 1.19:1 (#582). An empty field with no placeholder or icon had nothing else to show that it was there.

  - **At rest the border is `bg-black-500`**, where it was `otl-gray-200`, on Input, TextArea, DateField, TimeField, InputOTP's slots, SearchBar, Select's `outline` trigger, and DatePicker's and DateRangePicker's triggers. ThemeSwitch's `as="select"` is an `outline` Select, so it changes too. An InputAddon's divider follows its Input's border.
  - **Hovered, it's `bg-black-700`**, where it was `otl-gray-300`, on the ones that already had a hover border: SearchBar, Select, DatePicker and DateRangePicker. That's 10.44:1 in light and 11.99:1 in dark.
  - **An invalid field's border is `bg-danger-600`**, where it was `otl-danger-300`, 4.83:1 in light and 6.40:1 in dark. In light it differs from a valid field's by hue alone, so keep showing an error message too. An invalid Input shows one red line around its editable field, where it showed a red line inside a grey one, and keeps its size. The border around its addons stays grey.
  - **Disabled fields look as before,** valid or invalid. So do focused valid ones, a `ghost` Select, and every `default-outline` Button that isn't a picker's trigger.
  - **If your `className` sets a border colour,** check it. On TextArea, DateField, TimeField, SearchBar and Select's trigger, a colour such as `border-danger-600` had no effect, and now shows while the field is at rest. On SearchBar and Select the hovered border is still the library's unless you add a `hover:` colour. On Input, where a colour already applied to the wrapper, the addons' dividers now take it too. While one of these fields, or an Input, is disabled, its faint border now wins over your colour, `border-transparent` included, as a disabled Select's did already; to keep yours there, mark it important, such as `border-transparent!`. On InputOTP, a `className` still doesn't recolour the slots. A border class you added only to make a field easier to see can go.
  - **This departs from the design guideline,** whose images draw a fainter outline. DESIGN.md records it as a Divergence, and the guideline's Search bar and Password input pages (EN/MS) name the new colours.

  `full.css` in `@amerfathullah/myds-style` gains `border-inherit`, `[&:not(:first-child)]:border-l-inherit`, `[&:not(:last-child)]:border-r-inherit`, `aria-invalid:border-bg-danger-600`, `aria-invalid:focus:border-bg-danger-600`, `aria-invalid:disabled:border-otl-danger-300`, `disabled:aria-invalid:border-otl-danger-300`, `aria-invalid:enabled:not-focus:shadow-[0_0_0_1px_var(--color-bg-danger-600)]`, `not-forced-colors:aria-invalid:enabled:not-focus:data-[has-prepend=false]:rounded-l-[7px]`, `not-forced-colors:aria-invalid:enabled:not-focus:data-[has-append=false]:rounded-r-[7px]`, `[&:has(+div>input[data-has-prepend][aria-invalid=true]:enabled)]:border-r-bg-danger-600`, `[div:has(>input[data-has-prepend][aria-invalid=true]:enabled)+&]:border-l-bg-danger-600`, `has-[input:disabled]:border-otl-gray-200`, `has-[input:disabled]:hover:border-otl-gray-300`, `has-[input[aria-invalid=true]]:border-bg-danger-600`, `has-[input[aria-invalid=true]:disabled]:border-otl-danger-300`, `has-[>div>div>input[data-has-prepend]:disabled]:border-otl-gray-200`, `group-has-[>div>input[data-input-otp]:disabled]/input-otp:border-otl-gray-200`, `group-has-[>div>input[data-input-otp][aria-invalid=true]]/input-otp:border-bg-danger-600` and `group-has-[>div>input[data-input-otp][aria-invalid=true]:disabled]/input-otp:border-otl-danger-300`. It loses `[&:not(:first-child)]:border-l-otl-gray-200`, `[&:not(:last-child)]:border-r-otl-gray-200`, `aria-invalid:border-otl-danger-300`, `has-[input[aria-invalid=true]]:border-otl-danger-300` and `group-has-[>div>input[data-input-otp][aria-invalid=true]]/input-otp:border-otl-danger-300`.

- 7dfcd6d: DateField and TimeField now look disabled whenever their `<input>` is, including inside a `<fieldset disabled>`. Their frame and their calendar or clock icon took the disabled look only from the `disabled` prop, so in a disabled fieldset, which disables the input without the prop, the field showed a washed patch behind its value inside a white frame, beside an icon in its enabled colour. The frame and the icon now follow the input's `:disabled`, as the error styling follows its `aria-invalid`: a disabled field has a `bg-washed` frame with a `not-allowed` cursor and a `txt-black-500` icon, whether the prop or a disabled fieldset, with or without `className="group"`, disables it. A `disabled={false}` field inside a disabled fieldset, which the browser disables anyway, now looks disabled too. An enabled field looks as before, also inside an element you mark `group` or `group/field` that holds other disabled inputs. On a disabled field, a background you pass in `className` now gives way to the washed background, as on Input; before, some, such as `bg-transparent`, won. A `disabled` you added to each field in a disabled fieldset only for its look can go. `disabled` keeps its type, `boolean | undefined`. `full.css` in `@amerfathullah/myds-style` carries the new classes.
- 75f291e: In Chromium, DateField and TimeField now fill the focused segment of their native input (day, month or year; hour, minute, second or AM/PM) with primitive `primary-600` and `white` text, the same in both themes. Their classes matched the segment with `:focus`, which Chromium never matches on a `::-webkit-datetime-edit-*-field` pseudo-element, so the browser's own highlight showed instead; they now match it with `:focus-within`. The fill they asked for, `primary-500` with `txt-white`, is replaced: it fell short of the 4.5:1 contrast WCAG AA asks of text, and `txt-white` turns dark in the dark theme. Firefox still shows its own highlight, because it gives page CSS no way to style a segment. `full.css` in `@amerfathullah/myds-style` carries the new classes.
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

- 747ea47: A focused control's ring, and its outline under forced colours, now shows on all four sides beside a neighbour that fills. A neighbour that paints later, because it comes later in the page or is positioned, painted over the side of the ring that faced it:

  - **Calendar, and so DatePicker and DateRangePicker.** A day beside or above the selected day, a range's start, most days inside a range, a day above an outside day in the range, a month or year beside the selected one, and a day next to the one under the pointer lost one or two sides. The day, month and year buttons are now `relative z-10` while focused, by keyboard or not, and the Calendar's root is `isolate`, so a focused day doesn't paint over a page's sticky header.
  - **Navbar's mobile menu.** The item above an open dropdown's trigger lost its bottom side to the trigger's open or hover fill, and the item below the dropdown its top side to a hovered last sub-item. The dropdown's item is now `relative` only from `xl:` up, where the desktop panel needs it, and its trigger is `relative` while focused, so a hovered item below it doesn't cover its ring. The desktop menu is unchanged.
  - **Input.** A Button passed as an `InputAddon asChild` lost the side of its ring that faces the field. InputAddon is now `relative z-10` while anything in it has focus, and the Input's outer wrapper is `isolate`, so a focused addon doesn't paint over a sticky header or a pinned column.

  Nothing changes while no control has focus. An author's `classNames.day_button` still replaces the day button's classes whole, lift included.

  `full.css` in `@amerfathullah/myds-style` gains `focus:relative`, `focus:z-10`, `isolate` and `xl:relative`.

- 2e872fb: The controls below now show MYDS's focus ring on keyboard focus: a 3px `fr-primary` ring, or `fr-danger` on an invalid Input OTP. They show it only on keyboard focus, so a mouse click shows none, except on SearchBar and Input OTP, which ring while their input has focus.

  - **Links.** Link, and SiteLink, NavbarMenuItem and NavbarLogo, which render it, showed only the browser's outline. They now show the ring, with or without `asChild`, and a link that wraps onto two lines has a closed ring on each line. A NavbarMenuItem's link now fills its item, so the ring outlines the rounded area its hover background fills. NavbarLogo's link no longer fills the header's height, so its ring isn't cut off at the top of the window; you click its image and name. The NavbarMenuDropdown trigger shows the ring too.
  - **BreadcrumbLink** shows the ring. The one-line truncation moved from BreadcrumbItem onto the link, so the item no longer clips the ring. A long link still truncates to one line within the item's 200px.
  - **Accordion.** Its trigger showed only an underline, which hover shows too. Now its item shows the ring while the trigger has keyboard focus, and the underline stays. A focused link inside the content doesn't ring the item.
  - **Toast.** The close button and the toast card, which Tab reaches, showed no focus indicator at all. Both now show the ring. The viewport, which F8 focuses, shows it inset.
  - **TooltipTrigger**, the table's tooltip trigger included, and the **Tabs** panel show the ring. With `asChild`, TooltipTrigger adds no classes, so its child keeps its own ring.
  - **Rings in other colours.** TableCell's 3px outline in primitive `primary-600` @ 20%, which didn't re-theme, is now an inset `fr-primary` ring. SearchBar's and the active Input OTP slot's opaque `otl-primary-200` ring is now `fr-primary`, and an invalid slot's `otl-danger-200` ring is `fr-danger`, as on Input.
  - **Radio** showed an opaque 4px ring in its text colour, black or white: `clx` read its `ring-opacity-40`, a Tailwind 3 utility that Tailwind 4 doesn't generate, as a ring colour and dropped `ring-fr-primary`. It now shows the 3px `fr-primary` ring. So does DataTable's radio-selection column, which no longer rings after a click. That column's cells are now 32px wide with 4px before the radio, as the checkbox column's are.
  - **Forced colours.** Where rings don't render, as in Windows High Contrast, these controls show an outline on keyboard focus instead.

  **If you set focus styles on these yourself:** a ring class you pass to Link or SiteLink can't reliably replace the 3px ring. Link doesn't merge `className` with its own classes, so the stylesheet's order decides which ring shows. A padding class you pass to NavbarMenuItem still lands on the item, so it now adds to its link's padding.

  `full.css` in `@amerfathullah/myds-style` carries the new classes.

- a0d594f: Under forced colours, as in Windows High Contrast, Button and the other controls below now show when they have focus. Forced colours drop box-shadows, which draw every MYDS focus ring, so a focused control shows a 2px outline instead. These controls drew that outline all the time, at rest too, so keyboard focus changed nothing a user could see, which fails WCAG's SC 2.4.7 (Focus Visible). Now they draw it only while they have focus, from the keyboard or the mouse.

  - **Controls.** Button, and everything that renders it or reuses its classes, such as Pagination, the calendar's buttons and the DatePicker and DateRangePicker triggers; Input; Checkbox; SelectTrigger; TabsTrigger; and the CookieBanner's close cross. A disabled Button drew the outline too, and now draws none.
  - **Items in an open list.** Every SelectItem and DropdownItem in an open list drew an outline, disabled ones included. Now only the focused item does. Forced colours remove its highlight fill, so the outline is what shows which item has focus.
  - **Panels.** PopoverContent, such as the DatePicker's panel, and the CookieBanner draw the outline only while they hold focus themselves. The DatePicker's panel no longer shows a double border while a control inside it has focus, and the CookieBanner no longer has a box around it whenever it shows.
  - **Stray boxes.** These never take focus but drew an outline all the time, and now draw none: Input's bordered wrapper and InputAddon's default `<div>`, the Masthead's inner grid and MastheadHeader, the Navbar's mobile menu, and DataTable's pinned-column edge, which drew two bars down every row, over the next column's first letter.

  Nothing changes in normal colours: no element gains or loses an outline or a ring. The one exception is a focusable element you render through `InputAddon asChild`, such as a `<button>`, which now shows the browser's outline on keyboard focus, where it showed none.

  `full.css` in `@amerfathullah/myds-style` no longer carries `before:outline-hidden`, which only DataTable's pinned-column edge used.

  **If you set focus styles yourself:**

  - An outline-width class you pass to these components, such as `outline-2`, is no longer hidden at rest, so it now draws an outline at rest. Put it behind the Tailwind focus variant you want, such as `focus-visible:outline-2`.
  - Your own bare `outline-hidden` brings the permanent outline back under forced colours. Put it behind the Tailwind variant your ring is on: `focus-visible:outline-hidden`, or `focus:outline-hidden`.

- 780f859: `@amerfathullah/myds-style/fumadocs.css` is now tested with Fumadocs 17 as well as Fumadocs 16. Its colours don't change.
- 5f219bc: The Fumadocs theme, `@amerfathullah/myds-style/fumadocs.css`, now sets `--color-fd-ring` to the same primitives as the library's `fr-primary` focus ring: `primary-700` in light and `primary-300` in dark, where it was `primary-300` in light and `primary-700` in dark. Fumadocs UI 16 removes the outline and draws this 2px ring as the only focus cue on its buttons, such as each heading's copy-link button, the sidebar collapse buttons, the search trigger, the language select and a code block's copy button. Before, it was under the 3:1 that WCAG's SC 1.4.11 (Non-text Contrast) asks of a focus indicator:

  | Theme | Page and sidebar (`fd-background`) | Collapsed sidebar panel (`fd-muted`) |
  | ----- | ---------------------------------- | ------------------------------------ |
  | Light | 2.00:1 → 6.70:1 on `white`         | 1.91:1 → 6.42:1 on `gray-50`         |
  | Dark  | 2.64:1 → 8.87:1 on `gray-900`      | 2.22:1 → 7.46:1 on `gray-800`        |

  The ring in a docs site is now the same colour as the library's own focus ring. No other `--color-fd-*` colour changes, and docs apps that import `fumadocs.css` get the fix without changes of their own.

- 3d924cc: An InputIcon inside a Fragment, including one in an array, or inside your own component now gets room on the side it draws on. Input pads the field 40px on that side, as it does for an InputIcon passed directly, so the placeholder and typed text no longer run under the icon. The room is already there in server-rendered HTML, before the page hydrates. InputIcon's rendered element now carries the side it draws on in a new `data-input-icon` attribute, `"left"` or `"right"`, and Input pads the field from that attribute on a later sibling of its `<input>`. `data-has-left-icon` and `data-has-right-icon` are unchanged: they still describe Input's direct children only. Input's and InputIcon's props are the same. `full.css` in `@amerfathullah/myds-style` carries the new classes.
- a4c05a6: InputOTP's slots now take their invalid and disabled looks only from InputOTP's own `<input>`. Inside an element marked `group`, such as a `<div className="group">` or a `<fieldset className="group">`, and inside the library's `AccordionItem` and `Toast`, which are marked `group`, the slots took the look of any other control there. An invalid Input, DateField, TimeField or another InputOTP gave them the `otl-danger-300` border, and the active slot the `fr-danger` ring. A disabled Button, Checkbox or Input, or a `<select>` with a disabled placeholder `<option>`, gave them the `bg-washed` fill and `txt-black-500` text. A control among InputOTP's children, such as a disabled Resend button, did the same. All the while InputOTP's own input stayed valid and enabled, and assistive technology announced it so. Now the slots have an invalid field's border exactly when the input has `aria-invalid="true"`, from `invalid` or an `aria-invalid` you pass, and the disabled look exactly when the input is `:disabled`, from `disabled` or a `<fieldset disabled>`. The one exception is an InputOTP you place among another InputOTP's children, which still takes the outer one's look. InputOTP's own looks don't change. Its container's class is now `group/input-otp` instead of `group`, so a bare `group-*` class you put on InputOTP's children or on `InputOTPSlot` no longer keys off the container: pass `containerClassName="group"`, or use the `/input-otp` form, such as `group-hover/input-otp:`. `full.css` in `@amerfathullah/myds-style` carries the new classes.
- 6d0d3b0: DateField and TimeField now have the same semantic border whether `invalid` is omitted, `null` or `false`. With `invalid` omitted, the border fell back to the preset's primitive `gray-200`, which doesn't re-theme, so in the dark theme the field had a light edge. An invalid field now keeps its `bg-danger-600` border while focused and shows its 3px `fr-danger` ring only then, as the design guideline asks; focus used to replace both with the `otl-primary-300` border and `fr-primary` ring. At rest it shows no ring. The error styling now follows the input's `aria-invalid="true"`, which `invalid` sets, so an `aria-invalid` you pass yourself, as form libraries do, overrides `invalid`: `<DateField aria-invalid />` looks invalid, and `<DateField invalid aria-invalid={false} />` looks valid. `invalid` keeps its type, `boolean | null`. An `invalid={false}` added as a workaround is no longer needed. `full.css` in `@amerfathullah/myds-style` carries the new classes.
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

- 17d368c: A highlighted SelectItem or DropdownItem, the one the arrow keys or the pointer move to, can now be seen in both themes. It was set apart only by a fill and a darker text colour, all under 3:1: a SelectItem's or `default` DropdownItem's `bg-washed-active` fill is 1.13:1 against the `bg-dialog` panel in dark and 1.10:1 in light, and a `danger` DropdownItem's `bg-danger-50` 1.04:1 and 1.09:1, with its `txt-danger` text unchanged.

  - **The highlighted item now draws a 3px inset ring** on its fill: `fr-primary` on every SelectItem, single or `multiple`, selected or not, at every size, and on a `default` DropdownItem; `fr-danger` on a `danger` DropdownItem. In both themes the ring contrasts at least 5.9:1 with the item's fill and with the panel, above the 3:1 WCAG's SC 1.4.11 asks of a focus indicator. It's inset, so the list's scroll box doesn't clip it.
  - **It shows wherever Radix highlights an item,** so an item the pointer moves onto draws the ring too. Resting and disabled items don't change.
  - **Forced colours are unchanged:** the ring doesn't render there, and the highlighted item still draws its 2px outline.
  - **This departs from the design guideline,** whose "Menu list state" images and Dropdown page show only a fill. DESIGN.md records it as a Divergence, beside SearchBar's highlighted result, which takes the same ring.

  A `className` you pass SelectItem or DropdownItem keeps the ring, as it kept the fill.

  `full.css` in `@amerfathullah/myds-style` carries the new classes.

- 62a7514: The Navbar's hover and open fills can now be seen in the dark theme's mobile menu. A hovered menu item, a hovered dropdown item and an open `NavbarMenuDropdown` trigger filled with `bg-washed`, which in dark is `gray-850`, the same colour as the mobile menu's `bg-dialog` panel. So below `xl:` (1280px), on phones, tablets and narrow windows, the fills never showed.

  - **They now fill with `bg-washed-active`,** the token a highlighted Dropdown or Select item takes on the same `bg-dialog` panel. In dark that's `gray-800`: 1.13:1 against the mobile menu's panel, where it was 1.00:1, and 1.19:1 against the header in the desktop menu, where it was 1.05:1.
  - **Light doesn't change,** because `bg-washed-active` equals `bg-washed` (`gray-100`) there.
  - **Only the fill changes.** The text colour, the focus ring, the trigger's chevron and forced colours are as they were.

  `full.css` in `@amerfathullah/myds-style` now carries `hover:bg-bg-washed-active` and `data-[state=open]:bg-bg-washed-active`, and no longer carries `hover:bg-bg-washed` or `data-[state=open]:bg-bg-washed`, which only the Navbar used.

- b47ddb6: The Navbar's mobile menu, below `xl:` (1280px), now opens inside NavbarMenu's `<nav>`, so its links are in the page's navigation landmark (#316). Before, the menu's panel was at the end of `<body>`. Its links were in no landmark, and screen readers listed a "Main" navigation landmark with nothing in it.

  - **The menu's links are in "Main".** So are an open dropdown's. An `aria-label` or `aria-labelledby` on NavbarMenu names the landmark that holds them. The menu's panel is still a dialog named after the toggle.
  - **No empty landmark while the menu is closed.** Below `xl:`, the `<nav>` is hidden until the menu opens. People who move by landmark find it once they open the menu with the toggle, which stays in the `<header>`.

  **If you upgrade:** the panel is no longer a child of `<body>`. Update CSS or tests that look for it there, such as `body > [data-radix-popper-content-wrapper]`. Check CSS and tests that match descendants of `header` or `nav` too, such as `nav a`: below `xl:` they now match the open menu as well. The panel also inherits text styles you set on the Navbar, and shares the header's layer (`z-50`), where it had its own (`z-40`), so the header's thin shadow no longer falls on the top of the menu's list.

  If your `classNameNavDesktop` shows the menu bar's list below `xl:`, it no longer shows there while the mobile menu is closed, as the `<nav>` around it is hidden.

  The menu's position, size, scrolling and keyboard use don't change, and from `xl:` up nothing changes. The server-rendered HTML changes only in the `<nav>`'s new `max-xl:invisible` class. The props, types and exports don't change. `full.css` in `@amerfathullah/myds-style` gains `max-xl:invisible`.

  The docs (EN/MS) say that the mobile menu opens inside the `<nav>`, and that the `<nav>` is hidden while the menu is closed.

- fbfd2e0: Pagination's current page can now be seen in both themes. It was set apart only by a fill at 1.10:1 against the page in light and 1.19:1 in dark, and in dark a hovered page had the same fill.

  - **The current page now has a 1px `bg-black-700` border and a `txt-black-900` number.** The border contrasts at least 9.5:1 with the page and the fill in both themes, and stays while the page is hovered. The fill stays too.
  - **Everything else looks the same as before:** the button's size, the other page numbers, Previous and Next, focus rings and forced colours.
  - **To recolour the border or the number,** pass PaginationNumber a `className` such as `border-danger-600 text-txt-danger` on the current page. `border-transparent` hides the border in normal colours, and forced colours still paint it. If your `className` already sets a fill, the current page now has the border around it.
  - **This departs from the design guideline,** whose Pagination images draw no border on the current page. DESIGN.md records it as a Divergence. The develop docs (EN/MS) say the current page keeps its border and fill whatever its `aria-current`.

  `full.css` in `@amerfathullah/myds-style` gains `border-bg-black-700`, and loses nothing.

- 5e75405: Pagination now shows the current page under forced colours, as in Windows High Contrast. Its only mark was a fill, which forced colours paint as Canvas, and every page number drew the same box. Under forced colours, only the current page's number has a box now, and the others get one while hovered. Previous and Next keep theirs.

  `full.css` in `@amerfathullah/myds-style` gains `forced-colors:not-hover:border-[Canvas]`, and loses none.

- eb4591b: Pagination now fits phone widths. A list of page numbers that doesn't fit on one row wraps onto the next, each row centred. Before, it ran past both edges of the page, and on a phone the previous button could sit where no scrolling or tap reached it. AutoPagination's `simple` and `full` types wrap too, below `sm:` only, so longer labels, such as the Malay "Halaman 2 daripada 20", are no longer cut off. Lists that fit on one row look the same as before.

  **If you build a list from the parts:**

  - **To keep it on one row,** pass `flex-nowrap` to PaginationContent. A list whose text used to wrap inside its items now moves items to a second row instead, and `flex-nowrap` undoes that too.
  - **A PaginationContent wider than its items,** such as one with `w-full`, now centres them, and one with `flex-wrap` centres its rows. Pass `justify-start` to keep them at the start.

  `full.css` in `@amerfathullah/myds-style` gains `sm:flex-nowrap`, and loses none.

- 5b65fd4: A Radio option's RadioLabel and RadioHintText now dim exactly when the option's own radio button is disabled. They took `txt-black-disabled` and `otl-gray-300` only from the `disabled` of Radio or RadioItem, so a radio disabled another way looked disabled beside text in its enabled colours: inside a `<fieldset disabled>` (plain, `group`, nested or disabled after mount), with `disabled` on the RadioButton alone, or under `<Radio disabled>` with `<RadioItem disabled={false}>`, where Radix disables the radio anyway (#357). RadioItem now dims its label and hint from its radio's `:disabled`, whatever disabled it, when they sit directly in RadioItem or inside one wrapper there, and they come back when the fieldset is enabled again. RadioLabel and RadioHintText render `data-radio-label` and `data-radio-hint` for that. With RadioButton's `disabled` and in #357's case, the hint is now also marked `aria-disabled`, so contrast checkers exempt its dimmed colour, as they do the label's; RadioButton reports its disabled state to its RadioItem for that. In a disabled fieldset the hint isn't marked, because checkers exempt everything inside one. A colour class on a RadioLabel or RadioHintText no longer keeps it from dimming on a disabled option; on an enabled one it still applies. An `aria-disabled` you pass to RadioHintText still wins, but `aria-disabled={undefined}`, as a wrapper that forwards it passes, no longer removes the computed value. A RadioButton in a Radio nested inside an option doesn't change that option's look. No part's prop types change, and a RadioLabel or RadioHintText of this version still works under an older copy's RadioItem. `full.css` in `@amerfathullah/myds-style` carries the new classes.
- cffb31d: Radio, Switch and DataTable's radio column now show under forced colours, as in Windows High Contrast. Their marks were all backgrounds, which forced colours paint as Canvas: a checked radio and a selected row's radio drew nothing, and a Switch drew nothing whether on or off. Borders now draw them, which forced colours paint in the text colour:

  - **Radio and DataTable's radio column.** Checked, a ring and a dot.
  - **Switch.** Off, an outlined track with a filled thumb on the left. On, a filled track with a Canvas thumb on the right.
  - **Disabled controls** are drawn in GrayText. A disabled checked radio stays faded to 30%.

  This changes nothing in normal colours, where these borders are transparent. The border that a Switch that's off shows there is a separate change in this release.

  **If you style RadioButton or ToggleThumb through `className`:**

  - **A width class on RadioButton, such as `w-8`, no longer resizes its dot.** The dot is 6.4px at small and 8px at medium and large, two-fifths of the radio's own size.
  - **ToggleThumb's track now has a border.** A border colour, such as `border-danger-600`, recolours the outline an enabled switch has while it's off, and nothing while it's on, so use a `bg-*` class to recolour the track. `border-0` takes away that outline, and the one that forced colours paint while it's off.
  - **A checked RadioButton now keeps its border, transparent.** `border-0` takes away the ring that forced colours paint, checked or not.

  `full.css` in `@amerfathullah/myds-style` gains `before:border-[5px]`, `before:border-[7px]`, `before:border-[9px]`, `before:border-transparent`, `before:left-[4px]`, `before:top-[4px]`, `border-4`, `border-[3.2px]`, `checked:before:border-[3px]`, `data-[state=checked]:before:border-0`, `data-[state=checked]:border-8`, `data-[state=checked]:border-10`, `data-[state=checked]:border-12`, `data-[state=checked]:border-transparent`, `has-[:checked]:border-transparent`, `has-[:disabled]:text-[color:GrayText]`, `peer-disabled:text-[color:GrayText]` and `size-[6.4px]`, and loses `before:left-[5px]`, `before:top-[5px]`, `has-[:checked]:border-none` and `w-2/5`.

- 7baa1a2: The README's hero image now loads from this repository's default branch, not from upstream's CloudFront bucket (ADR-0006), so it keeps showing on GitHub and npm if the bucket goes.
- ee9b229: The unexported Sheet component is removed from `@amerfathullah/myds-react`. Its compiled files shipped in the package, but its `exports` map never had a `./sheet` entry, so `@amerfathullah/myds-react/sheet` could never be imported and no component used it. Nothing public changes: every subpath the package exports resolves as before, and its dependencies are the same. `full.css` in `@amerfathullah/myds-style` no longer carries the classes that only Sheet used.
- 5e57344: Raise the runtime dependencies to their latest stable releases.

  - **`@amerfathullah/myds-react`:** the Radix UI primitives, `@tanstack/react-table` 9.3.4, `react-day-picker` 10.0.3 and `tailwind-merge` 3.7.3.
  - **`@amerfathullah/myds-style`:** `tw-animate-css` 1.5.0.

  The peer ranges don't change: React 18 or 19, and Tailwind CSS 4.

- 75be647: In Chromium, a DateField or TimeField whose input is narrower than its text (a fixed `width`, or a `min-width` inside a narrow parent) now scrolls the focused segment fully into view, fill included, whenever keyboard focus moves to it. Chromium's focus scroll used to bring a segment into view only when it was entirely hidden, so a partly hidden one stayed cut off. The fields wrapper inside the edit area now has scroll padding of half its width on each side, which leaves only its centre line, and Chromium centres any focused segment that doesn't cross it. Typing that widens the focused segment, as when an empty AM/PM becomes PM, doesn't scroll it, and neither does a click. A segment wider than half the field, such as milliseconds when `step` is under 1, can stay partly cut. A field at its natural width keeps its layout and never scrolls, in left-to-right and right-to-left locales. `full.css` in `@amerfathullah/myds-style` carries the new classes.
- 6591296: A SearchBar's highlighted result, the one the arrow keys move to and Enter chooses, can now be seen in both themes. It had only a `bg-washed` fill, which is 1.055:1 against the results panel in dark and 1.10:1 in light. Focus stays in the input, so sighted keyboard users couldn't see which result Enter would pick.

  - **The highlighted result now draws a 3px inset `fr-primary` ring** on its `bg-washed` fill. In both themes the ring contrasts at least 3:1 with the fill and with the panel, as WCAG's SC 1.4.11 asks of a focus indicator.
  - **It shows wherever cmdk highlights a result,** so a result the pointer moves onto draws the ring too. Resting results don't change.
  - **This departs from the design guideline,** whose SearchBar page gives the highlighted result only `bg-washed`. DESIGN.md records it as a Divergence.

  A `className` you pass `SearchBarResultsItem` keeps the ring, as it kept the fill.

  `full.css` in `@amerfathullah/myds-style` carries the new classes.

- ba4baf7: A Select's highlighted option, the one the arrow keys move to and Enter picks, can now be seen in the dark theme. It had only a `bg-washed` fill, which in dark is `gray-850`, the same colour as the list's `bg-dialog` panel, and its text didn't change. So a keyboard user couldn't see which option had focus. Now they can, as WCAG's SC 2.4.7 (Focus Visible) asks.

  - **It now looks like a highlighted Dropdown item.** The option takes a `bg-washed-active` fill with `txt-black-900` text, as a focused default `DropdownItem` does and as the design guideline's Menu list state draws it. In dark that's a `gray-800` fill with white text.
  - **In light, only the text darkens,** from `txt-black-700` to `txt-black-900`, because `bg-washed-active` equals `bg-washed` there.
  - **Every highlighted option gets it:** one a mouse pointer moves onto, a selected one, which still shows its check, and the options of a `multiple` select. Resting and disabled options don't change.
  - **ThemeSwitch's select mode is fixed too,** as its options are SelectItems.

  **A text colour you pass in `className` gives way while the option is highlighted.** A plain class such as `text-txt-primary` on `SelectItem` now yields to `txt-black-900` on the highlighted option, as it does on `DropdownItem`. A `data-[highlighted]:` class you pass still wins.

  `full.css` in `@amerfathullah/myds-style` carries the new classes.

- 7be6695: SelectSeparator's line now shows in dark and under forced colours. It's a 1px `otl-gray-200` top border, as SelectFooter draws its line, so it's the colour of the panel's border and the footer's line in both themes and under forced colours. Before, it was a 1px box filled with `otl-divider`: in dark that's the panel's own `bg-dialog` colour, and forced colours paint a background as Canvas, the panel's colour, so the line didn't show. In light it's now `gray-200` where it was `gray-100`. Its size and place are unchanged: 1px tall, with the same margins, running edge to edge inside the panel's border.

  **If you style the separator through `className`:**

  - **A `bg-*` class no longer recolours the line.** A `border-*` colour does, such as `border-otl-gray-300`.
  - **A height class no longer thickens the line.** A `border-t-*` width does, such as `border-t-2`. A height now adds space under the border, which a `bg-*` class fills.
  - **A theme override of `--otl-divider` no longer reaches the line.** `--otl-gray-200` does, and it also colours the panel's border and the footer's line.

  `full.css` in `@amerfathullah/myds-style` carries the new `h-0` class.

- b72f44b: Following a skip link no longer draws an outline around the whole page (#424). A skip link moves focus to the page's `<main tabindex="-1">`, and the browser drew its own focus outline around all of it until the next Tab. The stylesheet now hides that outline, on the Tailwind import and in `full.css`.

  Only a focused `<main tabindex="-1">` changes. Controls, table cells and other elements keep their focus styles, and an outline utility you put on the `<main>` wins.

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

- ee5dd92: Table's and DataTable's scroll box now keeps keyboard focus clear of its sticky header and pinned columns. Before, Shift+Tab up through a height-limited table, or Tab and Shift+Tab across a pinned DataTable that scrolls sideways, could leave the focused control entirely under the header or a pinned column, where it couldn't be seen (WCAG 2.2 SC 2.4.11). `focus()` on a cell under the header didn't scroll it into view, and `scrollIntoView()` on a row put its top under the header.

  - **The scroll box is padded by what sticks inside it.** Table measures its sticky header's height and, in a DataTable, the pinned columns' widths as they render and resize, and pads its scroll box by each plus 4px, and by 4px at the bottom (`scroll-padding`). So focus, `focus()` and `scrollIntoView()` stop a control clear of them, its focus ring included.
  - **Nothing moves at rest.** Rendering, wheel scrolling, `scrollTop`/`scrollLeft` and clicks land where they did. PageDown and Space now scroll about a header's height less per step, Tab onto a pinned control can slide the unpinned columns sideways, and Tab into the header of a scrolled table scrolls it back up.
  - **A control can still straddle a pinned column's edge** and stay partly covered: browsers don't scroll sideways for a control that is partly in view.
  - **To turn it off,** pass `scroll-p-0` in Table's or DataTable's `className`, or `scroll-pt-0` and the like for one side.
  - **`full.css`** in `@amerfathullah/myds-style` gains the wrapper's `scroll-pt-[calc(var(--table-header-height)+4px)]`, `scroll-pr-[calc(var(--table-pin-right)+4px)]`, `scroll-pb-1` and `scroll-pl-[calc(var(--table-pin-left)+4px)]`.

- 4877613: A DataTable with pinned columns and a height limit now keeps its sticky header on top while it scrolls. Pinned body cells painted over the header: its labels, its 2px rule and the controls in its pinned columns, so a click on Widen, Sort, Select all rows, Clear selection or a tooltip trigger there landed on a hidden row, and a focused control was covered. The last left- and right-pinned columns' cells also stuck to the top of the box once their rows scrolled past, piling up over the header and away from their rows.

  - **TableHeader** is now `z-20`, above DataTable's pinned cells (`z-10`) and positioned content in a cell that sets no z-index of its own, such as the radio column's inputs or an Input in a plain Table.
  - **Table**'s scroll wrapper is now `isolate`, so the table's stacking stays inside it. Pinned cells no longer paint over an app's own sticky bar when the page scrolls a table under it, with or without a height limit, and the raised header doesn't either. A `position: fixed` element rendered inside a table without a portal is now held inside the table's stacking too; the library's overlays portal to `<body>`, so they aren't affected.
  - **DataTable**'s last pinned columns no longer carry a stray `top-0`, so pinned cells stick only to their side. The inset shadow along their inner edge is unchanged.

  Scrolled sideways, pinned cells still stay above the unpinned cells that pass under them. At rest the table looks as before, apart from a few anti-aliased edge pixels.

  **If you upgrade:**

  - A `position: fixed` element you render inside a Table or DataTable without a portal, such as your own popup, now stacks within the table, so it can't rise above content after the table. Portal it to `<body>`, as the library's overlays do.
  - Positioned content you put in a cell now passes under the sticky header unless you give it a z-index of 20 or more.

  `full.css` in `@amerfathullah/myds-style` gains `z-20`.

- 2868dd6: Tabs now show which tab is selected under forced colours, as in Windows High Contrast. In every variant and size, the selected tab has a 2px line under its label, as wide as the tab's content, in the text colour. The `line` variant's baseline shows there too. Before, every mark of the selected tab was a background (the `line` bar, the `pill` and `enclosed` fills), and so was the baseline. Forced colours paint a background as Canvas, so once focus left the list, the selected tab looked like the others. The new line is a border, which forced colours paint even while it's transparent, as it is on the `line` variant. The baseline is now a border, in the same place and colour. In normal colours, the `line` variant looks the same as before.

  **If you style TabsTrigger or a `line` TabsList through `className`:**

  - **An `after:` class on TabsTrigger now styles the new line's `::after`,** which is absolutely positioned and has no height. Content you add with one, such as `after:content-['*']`, no longer takes up space in the tab.
  - **A `before:bg-*` class on a `line` TabsList no longer recolours the baseline.** A `before:border-*` colour does, such as `before:border-primary-600`. As with `before:bg-*` before, a colour whose class comes earlier in the stylesheet than `otl-gray-200`'s, such as `danger-600`, has no effect.
  - **A `before:h-*` class on a `line` TabsList no longer thickens the baseline.** A `before:border-b-*` width does, such as `before:border-b-2`.

  `full.css` in `@amerfathullah/myds-style` gains `after:border-transparent`, `after:bottom-0.5`, `after:h-0`, `after:inset-x-2.5`, `after:inset-x-3`, `before:border-b`, `before:h-0` and `data-[state=active]:after:border-b-2`, and loses `before:bg-otl-gray-200` and `before:h-[1px]`.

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

- 13079dd: On small and short windows, toasts, the Navbar and CookieBanner no longer cover each other's controls.

  - **Toasts stack above the cookie banner.** Below `lg:` (1024px), while a CookieBanner is shown, the toasts sit above it and follow it as it changes size. Before, on a phone a toast covered the banner's "Customise" and "Save preferences" buttons. With no banner, and from `lg:` up, they're at the window's bottom as before.
  - **CookieBanner leaves 100px free above it.** The Masthead and the Navbar, which stack in front of it, no longer cover its title and close button in a short window, such as a phone held sideways. Content that doesn't fit scrolls inside it, as before. In a window under about 250px tall, as at high zoom, the banner can still be 128px tall.
  - **A toast's margin widens from 18px to 24px at `md:` (768px)**, as the design guideline says, not at `sm:` (640px).
  - **When toasts don't all fit, the newest stays whole** and the oldest are cut off. Before, all of them were squashed to fit. This applies with no banner too.

  No props, types or exports change. A `className` that sets the toast viewport's `bottom-*`, or CookieBanner's `max-h-*`, still wins. CookieBanner's also needs a `md:max-h-*`, as before.

  `DESIGN.md` and the docs (EN/MS) describe the new layout.

- 0868970: In Chromium, TimeField no longer cuts off the end of its last segment ("09:30 AM" read "09:30 AN"). Chromium overrides the width of a date or time input's edit area with an estimate built from its segments' text, which leaves out the 2px margins the components put around each separator, and cuts off whatever doesn't fit. It cut TimeField at every size and `step`, and at every pixel density and zoom level tested. DateField and TimeField now give the edit area no box (`display: contents` on `::-webkit-datetime-edit`), so the fields wrapper inside it sizes to the segments, and a field widens only by what its segments need, if anything. DateField, which wasn't cut, keeps its width. Remove any `style={{ minWidth: "5.5rem" }}` workaround: it is no longer needed. `full.css` in `@amerfathullah/myds-style` carries the new class.
- 80936a8: Remove classes that never did anything. Nothing looks different.

  - **Focus classes on elements that can't take focus:** the Calendar's day cells, DateField's and TimeField's frames, and the wrapper around DataTable's selection radio. `full.css` loses its three rules for the day cells: `focus:*:bg-primary-600`, `focus:*:text-white` and `focus:*:bg-bg-primary-200`.
  - **A stray `space` class** on TabsTrigger, and a second copy of Button's focus ring on the Calendar's month and year buttons.

## 2.0.1

### Patch Changes

- e8bc6e6: Patch release with no change to the public API. `@amerfathullah/myds-react` is rebuilt after an internal lint cleanup: component prop types that were empty interfaces are now type aliases, and the Select multiple-value handler drops an unused assignment. `@amerfathullah/myds-style` is republished unchanged so both packages stay on the same version.

## 2.0.0

### Major Changes

- 56b9af8: The MYDS preset is now native to Tailwind 4: a CSS import in place of the Tailwind 3 JS preset. Every MYDS token keeps its value and its utility name (`bg-bg-white`, `text-txt-black-900`, `rounded-md`, `shadow-card`, …) in both themes, and Tailwind's default colour palette is still unavailable.

  **Removed:** the JS exports `preset` and `preset_fumadocs`, `tailwind.config.js` and the `index.d.ts` types. `tailwindcss` 3 and `tailwindcss-animate` are no longer dependencies. **Added:** the main entry `@amerfathullah/myds-style` (CSS) and `@amerfathullah/myds-style/fumadocs.css`. **Unchanged:** `full.css`, `color.css`, `light.css` and `dark.css`; `full.css` is now built with Tailwind 4.

  ### Migrating from 1.x
  1. **Switch to the new package names.** 2.0.0 continues `@govtechmy/myds-*` 1.x as `@amerfathullah/myds-*`. Swap each `@govtechmy/myds-*` dependency for its `@amerfathullah/myds-*` successor, then replace `@govtechmy/myds-` with `@amerfathullah/myds-` in every import, CSS `@import` and `@source` path. If you use both packages:

     ```sh
     npm install @amerfathullah/myds-react @amerfathullah/myds-style
     ```

  2. **Install Tailwind 4** with the integration for your build tool, such as `@tailwindcss/vite` or `@tailwindcss/postcss`. `tailwindcss` ^4 is an optional peer dependency: you need it only to use the CSS import, not for `full.css`. Tailwind 4 needs Safari 16.4, Chrome 111 or Firefox 128 or newer, and that applies to `full.css` too. See Tailwind's [upgrade guide](https://tailwindcss.com/docs/upgrade-guide).

  3. **Replace `presets: [preset]` with the CSS import.** Import MYDS once, after Tailwind, and point `@source` at the component library in place of the `content` glob:

     ```css
     @import "tailwindcss";
     @import "@amerfathullah/myds-style";

     @source "../node_modules/@amerfathullah/myds-react/dist";
     ```

     The import includes `color.css`, `light.css` and `dark.css`, so drop separate imports of them. Delete `tailwind.config.*` if it only loaded the preset. Move your own extensions into `@theme` (for example `--color-brand: #123456;`), because Tailwind 4 reads JS configs only through its legacy `@config`. The fonts aren't part of the import, so keep loading Inter and Poppins yourself, or use `full.css`.

  4. **Fumadocs: replace `preset_fumadocs`.** Import the Fumadocs entry after the Fumadocs theme, and import MYDS before Fumadocs so the MYDS colour reset doesn't remove Fumadocs' own colours:

     ```css
     @import "tailwindcss";
     @import "@amerfathullah/myds-style";
     @import "fumadocs-ui/css/neutral.css";
     @import "fumadocs-ui/css/preset.css";
     @import "@amerfathullah/myds-style/fumadocs.css";
     ```

  5. **Class names.** No MYDS class changes. Some Tailwind core utilities changed in Tailwind 4, so check classes in your own markup:
     - `outline-none` is now `outline-hidden`.
     - A bare `ring` is 1px; write `ring-3` for the old 3px.
     - Stacked Tailwind variants (`hover:`, `before:`, `*:` …) apply left to right, so `*:hover:x` becomes `hover:*:x` and `before:data-[state=open]:x` becomes `data-[state=open]:before:x`.
     - `bg-gradient-to-*` now interpolates in oklab; use `bg-linear-to-*/srgb` to keep the same colours.
     - Gradient stops now begin with the gradient's position, so an arbitrary `bg-[conic-gradient(var(--tw-gradient-stops))]` renders nothing; use `bg-conic/srgb`.
     - Tailwind 4's preflight also removes the browser's 1px padding from table cells and from inside native date and time inputs.
     - `hover:` styles now apply only on devices that can hover, so a tap on a touch screen no longer leaves them on.
     - Tailwind 4's default `font-sans` stack starts with `-apple-system` instead of `ui-sans-serif, system-ui`. `font-body` and `font-heading` keep Tailwind 3's stack after Inter and Poppins, so put `font-body` on your page's root, as before, rather than relying on the default font.
     - `blur-sm` is now `blur-xs`, and a bare `blur` is now `blur-sm`.
     - Don't apply Tailwind's renames to `rounded-*` or `shadow-*` classes. MYDS defines both scales itself, and their names and values haven't changed: `rounded-sm` is still 6px, and only `shadow-button`, `shadow-card` and `shadow-context-menu` exist.

     The import keeps three Tailwind 3 defaults the MYDS look depends on: borders default to `gray-200`, input and textarea placeholders are `gray-400`, and buttons have a pointer cursor.

  6. **React.** `@amerfathullah/myds-react` 2.x needs this release. Its React peer range is unchanged: `^18.0.0 || ^19.0.0`.

- 839fbb4: MYDS is now published as `@amerfathullah/myds-react` and `@amerfathullah/myds-style`, continuing `@govtechmy/myds-*` 1.x under names this repository can publish. The migration guide's first step covers the switch. The docs, standard site and Storybook import the new names, and the docs installation pages install them.

## 1.0.0

### Major Changes

- :q
- Fix patch tailwind

## 0.0.10

### Patch Changes

- c6a904f: Fix Tabs vertical padding

## 0.0.9

### Patch Changes

- 2558fb8: Fix alert dialog spacing

## 0.0.8

### Patch Changes

- 1ae118c: Fix Tooltip trigger animation
- 263f775: Refactor CookieBanner component

## 0.0.7

### Patch Changes

- 07e9ffb: Refactored Masthead component

## 0.0.6

### Patch Changes

- 9d51bae: Refactor Navbar component

## 0.0.5

### Patch Changes

- 7964da7: Style update

## 0.0.4

### Patch Changes

- 6ddcc13: Fix --danger color to comply WCAG contrast
- 6ddcc13: CSS output rebuild

## 0.0.3

### Patch Changes

- 97ed561: export tailwind config

## 0.0.2

### Patch Changes

- 23aa39e: adding readme
- 23aa39e: rename myds-css to myds-style

## 0.0.1

### Patch Changes

- eeb6bd4: trial publish
