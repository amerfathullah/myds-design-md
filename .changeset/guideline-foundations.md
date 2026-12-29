---
"@amerfathullah/myds-style": minor
"@amerfathullah/myds-react": minor
---

The preset now has classes for the parts of the design guideline's foundations that it lacked. Upgrade both packages together.

**The change you're most likely to see: `<h1>` to `<h6>` are now Poppins,** as the guideline asks of page headers and section titles, under the Tailwind import and `full.css` alike. They took the page's font. If your headings have `font-heading`, nothing changes. To keep one in Inter, add `font-body` to it; to keep them all, add `@layer base { h1, h2, h3, h4, h5, h6 { font-family: inherit; } }` after the import. With the Tailwind import, load Poppins as well as Inter. The library's own titles, such as an accordion's, stay in Inter.

**New classes**

- **`rich-text`** sets the guideline's Rich Text Format scale on an article's headings, paragraphs, lists, quotes and links. Each size is a class too: `text-rich-h1` to `text-rich-h6`, and `text-rich-p`.
- **`tablet:` and `desktop:`** are the guideline's tiers, at 768px and 1024px, the same as Tailwind's `md:` and `lg:`. `max-tablet:` is mobile alone.
- **`page-container` and `page-grid`** are the 12-8-4 grid, and `max-w-content`, `max-w-article` and `max-w-media` its container widths: 1280px, 640px and 740px.
- **`motion-[type]-[duration]`** are the guideline's motion tokens: `easeoutback.medium` is `motion-easeoutback-medium`, and `easeout.1000` is `motion-easeout-1000`. `motion-instant` is no transition. `duration-short`, `duration-medium` and `duration-long` are the durations alone.

If your own `@theme` already names a `tablet` or `desktop` breakpoint, or a `content`, `article` or `media` container, yours still wins.
