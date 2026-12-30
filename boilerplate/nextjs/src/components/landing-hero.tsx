import NextLink from "next/link";
import type { Dictionary } from "@/dictionaries";
import { Button } from "./button";

type LandingHeroProps = {
  lang: string;
  siteName: string;
  text: Dictionary["home"]["hero"];
};

/** What the service is, and the one main action, which leads to login. */
export function LandingHero({ lang, siteName, text }: LandingHeroProps) {
  return (
    <section aria-labelledby="hero" className="flex flex-col items-start gap-6">
      <h1
        id="hero"
        className="text-heading-md text-txt-black-900 max-w-article font-semibold"
      >
        {siteName}
      </h1>
      <p className="text-body-lg max-w-article">{text.description}</p>
      <Button asChild variant="primary-fill" size="large">
        <NextLink href={`/${lang}/login`}>{text.action}</NextLink>
      </Button>
    </section>
  );
}
