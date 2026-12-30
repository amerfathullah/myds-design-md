import { en } from "@/dictionaries/en";
import { ms } from "@/dictionaries/ms";

/**
 * Every page the shared checks in `every-page.spec.ts` run on, in both
 * languages. To check another page, add its address after the language, and the
 * part of the dictionary that holds its title and description.
 */
export const pages = Object.entries({ en, ms }).flatMap(([lang, text]) =>
  [
    { address: "", status: 200, content: text.home },
    { address: "/no-such-page", status: 404, content: text.notFound },
  ].map(({ address, ...page }) => ({
    path: `/${lang}${address}`,
    lang,
    text,
    ...page,
  })),
);
