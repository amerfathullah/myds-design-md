import type { Metadata } from "next";
import { LandingHero } from "@/components/landing-hero";
import { LandingHighlights } from "@/components/landing-highlights";
import { LandingHowItWorks } from "@/components/landing-how-it-works";
import { getDictionary } from "@/dictionaries";

// Sends an address such as `/foo.bar`, which isn't a language, to the not-found
// page. Keep it out of the layout: there, a page below with its own
// `generateStaticParams` would answer 404 for every address it doesn't list.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { site, home } = getDictionary((await params).lang);
  return { title: site.name, description: home.hero.description };
}

/**
 * Each section is separate, so you can remove, reorder or rewrite one alone.
 * Two things to keep: an `<h1>`, which the hero holds, and no link in the page
 * frame to a section you removed.
 */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const { site, home } = getDictionary(lang);

  return (
    <div className="page-container flex flex-col gap-8 py-16">
      <LandingHero lang={lang} siteName={site.name} text={home.hero} />
      <LandingHighlights text={home.highlights} />
      <LandingHowItWorks text={home.howItWorks} />
    </div>
  );
}
