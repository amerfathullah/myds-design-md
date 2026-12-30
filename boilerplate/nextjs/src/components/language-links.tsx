"use client";

import { Button } from "@amerfathullah/myds-react/button";
import NextLink from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { Language } from "@/dictionaries";

export type LanguageOption = { lang: Language; name: string; code: string };

/** Links to the page being shown in each of the site's other languages. */
export function LanguageLinks({ options }: { options: LanguageOption[] }) {
  return (
    // Pages are built ahead of time, when the query isn't known yet
    <Suspense fallback={<Links options={options} query="" />}>
      <LinksWithQuery options={options} />
    </Suspense>
  );
}

function LinksWithQuery({ options }: { options: LanguageOption[] }) {
  const query = useSearchParams().toString();
  return <Links options={options} query={query && `?${query}`} />;
}

type LinksProps = { options: LanguageOption[]; query: string };

function Links({ options, query }: LinksProps) {
  const router = useRouter();
  // `/en/foo` without its language
  const rest = usePathname().replace(/^\/[^/]*/, "");

  return options.map(({ lang, name, code }) => {
    const href = `/${lang}${rest}${query}`;
    return (
      <Button key={lang} asChild variant="default-ghost" size="small">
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
          <span className="sm:hidden">{code}</span>
          <span className="max-sm:sr-only">{name}</span>
        </NextLink>
      </Button>
    );
  });
}
