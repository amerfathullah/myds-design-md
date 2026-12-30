import type { Dictionary, Language } from "@/dictionaries";
import { en } from "@/dictionaries/en";
import { ms } from "@/dictionaries/ms";

/** Every language the site has. One left out is a type error. */
export const languages = { en, ms } satisfies Record<Language, Dictionary>;

/**
 * Every page the shared checks in `every-page.spec.ts` run on, in every
 * language. To check another page, add its address after the language, and the
 * part of the dictionary that holds its title and description.
 */
export const pages = Object.entries(languages).flatMap(([lang, text]) =>
  [
    { address: "", status: 200, content: text.home },
    { address: "/login", status: 200, content: text.login },
    { address: "/dashboard", status: 200, content: text.dashboard },
    { address: "/no-such-page", status: 404, content: text.notFound },
  ].map(({ address, ...page }) => ({
    path: `/${lang}${address}`,
    lang,
    text,
    ...page,
  })),
);
