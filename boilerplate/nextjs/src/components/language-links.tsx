"use client";

import { Button } from "@amerfathullah/myds-react/button";
import NextLink from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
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
  return (
    // Pages are built ahead of time, when the query isn't known yet
    <Suspense fallback={<Links {...props} query="" />}>
      <LinksWithQuery {...props} />
    </Suspense>
  );
}

function LinksWithQuery(props: LanguageLinksProps) {
  const query = useSearchParams().toString();
  return <Links {...props} query={query && `?${query}`} />;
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
