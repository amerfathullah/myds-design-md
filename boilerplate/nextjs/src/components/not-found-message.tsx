import NextLink from "next/link";
import { getDictionary } from "@/dictionaries";
import { Button } from "./button";

/** What the not-found page says, inside the page frame. */
export function NotFoundMessage({ lang }: { lang: string }) {
  const { title, description, action } = getDictionary(lang).notFound;

  return (
    <div className="page-container flex flex-col items-start gap-6 py-16">
      <h1 className="text-heading-md text-txt-black-900 max-w-article font-semibold">
        {title}
      </h1>
      <p className="text-body-lg max-w-article">{description}</p>
      <Button asChild variant="primary-fill" size="large">
        <NextLink href={`/${lang}`}>{action}</NextLink>
      </Button>
    </div>
  );
}
