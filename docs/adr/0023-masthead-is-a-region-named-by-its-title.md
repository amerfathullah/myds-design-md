# The Masthead is a region named by its title

The page frame puts the Masthead before the Navbar's `<header>`, and Masthead rendered a plain `<div>`, so its title and explainer sat outside every landmark (#218). Screen-reader users who move by landmark skipped the part of the page that tells citizens the Government runs it. #218 documented the props that fix this, but each official service had to add them. Now Masthead does it (#419): it renders `role="region"` with `aria-labelledby` pointing at its MastheadTitle, as CookieBanner is named by its own title (ADR-0009).

- **A name, or no role.** The library adds the role only once there's a name, from the title or from the author. Browsers don't expose a `role="region"` with no name as a landmark, yet it passes axe's `region` rule, so it would hide the problem and not fix it. A title with no children, such as a translation that hasn't loaded, gives no name. Masthead can't tell when children render nothing, such as a component that returns `null`.
- **The title registers its id in the browser,** before the page paints: the author's `id`, or one from `useId()`. An effect never runs on the server, so server markup has no default region. Until the page hydrates, the Masthead is as it was. An author who needs the region there passes `role="region"` and `aria-labelledby`, as #218 documented.
- **The author wins.** An `aria-label` or `aria-labelledby` on Masthead replaces the title as the name, and makes it a region with no title too. A role other than `region` also stops the title naming it, so `role="none"` opts out.
- **The defaults aren't placed before `{...props}`,** where ADR-0008 puts built-in names. A wrapper that passes `aria-labelledby={undefined}` would erase the name there and leave the role. Masthead works both out from the author's props, as CookieBanner does its name, and `undefined` counts as not passed.

## Considered Options

- **Put the region in server markup, with an id Masthead makes and passes down to the title**: rejected. On the server, Masthead can't know whether a title will render, or whether it has an `id` of its own. In either case the region has no name, and axe goes quiet.
- **The same, corrected after hydration**: rejected. In those cases the server still sends a region with no name, which visitors without JavaScript keep. It also takes the most code. All it gains is the time before hydration, when the Masthead's trigger doesn't work either.
- **A fixed `id="masthead-title"`**: rejected. It needs no hooks, but it leaves the same regions with no name, and two Mastheads on a page repeat the id.
- **A default English `aria-label`**: rejected. ADR-0008 keeps those for controls and dialogs that show no text of their own. The Masthead shows its title, and a Malay page would get an English name.
- **One `<header>` around the Masthead and the Navbar**: not taken, as in #92. The Navbar renders the `<header>` itself.
- **Stop at #218's documented props**: rejected. Every service that doesn't read that note keeps the gap.

## Consequences

- MastheadTitle always renders an `id`.
- A Masthead wrapped in a named `<section>` is two nested regions, until the author moves the label onto Masthead or passes `role="none"`.
- Two Mastheads with the same title on one page fail axe's `landmark-unique`.
- `masthead.tsx` uses hooks and a context, and has no `"use client"`, like CookieBanner and Navbar. Its built entry already threw under React's react-server build.
- The docs site's own Masthead keeps #218's props, because it renders on the server. So do Templates B and C, because the version they install may be older than this default.
- It ships as a minor release. Masthead's and MastheadTitle's prop and ref types don't change.
