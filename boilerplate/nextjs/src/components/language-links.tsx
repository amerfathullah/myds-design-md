"use client";

import { Button } from "@amerfathullah/myds-react/button";
import NextLink from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { Language } from "@/dictionaries";

export type LanguageOption = { lang: Language; name: string; code: string };

type LanguageLinksProps = {
  /** The page's own language */
  lang: string;
  options: LanguageOption[];
  /** Whether the address has no page, in this language or another */
  isNotFound?: boolean;
};

/** Links to the page being shown in each of the site's other languages. */
export function LanguageLinks(props: LanguageLinksProps) {
  // Most pages are built ahead of time, when the query isn't known yet, so what
  // reads it waits for the browser. The links don't: they would be replaced as
  // the page's scripts load, and the keyboard would lose its place on them. The
  // cost is that until then, the links leave the query out, on every page.
  const [query, setQuery] = useState("");
  return (
    <>
      <Suspense>
        <QueryReader onQuery={setQuery} />
      </Suspense>
      <Links {...props} query={query} />
    </>
  );
}

/** Tells `onQuery` the address's query, such as `?page=2`, and shows nothing. */
function QueryReader({ onQuery }: { onQuery: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => onQuery(query && `?${query}`), [query, onQuery]);
  return null;
}

type LinksProps = LanguageLinksProps & { query: string };

function Links({ lang: ownLang, options, isNotFound, query }: LinksProps) {
  const router = useRouter();
  // `/en/foo` without its language. `/foo.bar` has none.
  const rest = usePathname().replace(new RegExp(`^/${ownLang}(?=/|$)`), "");

  return options.map(({ lang, name, code }) => {
    const href = `/${lang}${rest}${query}`;
    const label = (
      <>
        <span className="sm:hidden">{code}</span>
        <span className="max-sm:sr-only">{name}</span>
      </>
    );
    return (
      <Button key={lang} asChild variant="default-ghost" size="small">
        {isNotFound ? (
          // Next.js's link would fetch the other not-found page in the
          // background, and the browser would log its 404 as an error
          <a href={href} lang={lang} hrefLang={lang}>
            {label}
          </a>
        ) : (
          <NextLink
            href={href}
            lang={lang}
            hrefLang={lang}
            onNavigate={(event) => {
              // The `#part` of an address is known only in the browser
              if (!window.location.hash) return;
              event.preventDefault();
              router.push(href + window.location.hash);
            }}
          >
            {label}
          </NextLink>
        )}
      </Button>
    );
  });
}
