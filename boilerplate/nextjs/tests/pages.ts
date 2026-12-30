import { groupNames } from "@/app/[lang]/components/groups";
import { componentsText } from "@/app/[lang]/components/text";
import type { Dictionary, Language } from "@/dictionaries";
import { en } from "@/dictionaries/en";
import { ms } from "@/dictionaries/ms";
import { fallbackLanguage } from "@/site-settings";

/** Every language the site has. One left out is a type error. */
export const languages = { en, ms } satisfies Record<Language, Dictionary>;

type Content = { title: string; description: string };

/** A page's title in the browser's tab. */
export function documentTitle(content: Content, { site }: Dictionary) {
  // The landing page's heading is the site's name, which needn't come twice
  return content.title === site.name
    ? site.name
    : `${content.title} | ${site.name}`;
}

/**
 * The pages the site has in every language. To check another page, add its
 * address after the language, and the part of the dictionary that holds its
 * title and description.
 */
const pagesInEachLanguage = Object.entries(languages).flatMap(([lang, text]) =>
  [
    {
      address: "",
      status: 200,
      content: {
        title: text.site.name,
        description: text.home.hero.description,
      },
    },
    { address: "/login", status: 200, content: text.login },
    { address: "/register", status: 200, content: text.register },
    { address: "/terms", status: 200, content: text.terms },
    { address: "/apply", status: 200, content: text.apply },
    { address: "/dashboard", status: 200, content: text.dashboard },
    {
      address: "/dashboard/SAMPLE-0028",
      status: 200,
      content: {
        title: text.application.title.replace("{reference}", "SAMPLE-0028"),
        description: text.application.description,
      },
    },
    // The components pages
    {
      address: "/components",
      status: 200,
      content: componentsText[lang as Language],
    },
    ...groupNames.map((group) => ({
      address: `/components/${group}`,
      status: 200,
      content: componentsText[lang as Language].groups[group],
    })),
    { address: "/no-such-page", status: 404, content: text.notFound },
  ].map(({ address, ...page }) => ({
    path: `/${lang}${address}`,
    lang,
    text,
    ...page,
  })),
);

/** Every page the shared checks in `every-page.spec.ts` run on. */
export const pages = [
  ...pagesInEachLanguage,
  // Taken for a file, so it isn't redirected to a language. There is no such
  // file, so it gets the not-found page, in the fallback language.
  {
    path: "/foo.bar",
    lang: fallbackLanguage,
    text: languages[fallbackLanguage],
    status: 404,
    content: languages[fallbackLanguage].notFound,
  },
];
