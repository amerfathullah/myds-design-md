import type { Metadata } from "next";
import { headers } from "next/headers";
import { NotFoundMessage } from "@/components/not-found-message";
import { getDictionary, isLanguage, type Language } from "@/dictionaries";
import { languageHeader } from "@/language-header";
import { fallbackLanguage } from "@/site-settings";
import { SiteDocument, siteMetadata } from "./site-document";

/** The language of the address, or the fallback language if it names none. */
async function getLanguage(): Promise<Language> {
  const lang = (await headers()).get(languageHeader) ?? "";
  return isLanguage(lang) ? lang : fallbackLanguage;
}

export async function generateMetadata(): Promise<Metadata> {
  const { site, notFound } = getDictionary(await getLanguage());
  return {
    ...siteMetadata,
    title: `${notFound.title} | ${site.name}`,
    description: notFound.description,
  };
}

/** The whole document Next.js sends for an address that has no page. */
export default async function GlobalNotFound() {
  const lang = await getLanguage();
  return (
    <SiteDocument lang={lang} isNotFound>
      <NotFoundMessage lang={lang} />
    </SiteDocument>
  );
}
