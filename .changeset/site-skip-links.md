---
"@govtechmy/myds-docs": patch
"@govtechmy/kd-standard": patch
---

Every page of both sites opens with MYDS's skip link, "Skip to main content" or "Langkau ke kandungan utama" (#421). Only the docs pages had one, which came with Fumadocs 17 and was in English on Malay pages too. It's hidden now, so there's one link per page.

- **Where it goes.** To the page's content, after the site's header. The page title shows below the sticky bars, which covered it on phones.
- **One `<main>` per page.** The home and not-found pages had one inside another, and Fumadocs' held the site's header. Now each page's `<main>` holds only its content, and the site's footer is a `<footer>` after it.
- **apps/standard has its own not-found page,** in Malay and in the site's frame. It showed Next.js's English one.
- **The Skiplink page's preview** no longer puts a second `<main>` on the page.
