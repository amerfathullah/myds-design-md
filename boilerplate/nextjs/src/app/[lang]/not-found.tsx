import NextLink from "next/link";
import { lang } from "next/root-params";
import { Button } from "@/components/button";
import { getDictionary } from "@/dictionaries";

/** What the page frame holds when a page calls `notFound()`. */
export default async function NotFound() {
  // Next.js gives this file no `params`
  const language = await lang();
  const { title, description, action } = getDictionary(language).notFound;

  return (
    <div className="page-container flex flex-col items-start gap-6 py-16">
      <h1 className="text-heading-md text-txt-black-900 max-w-article font-semibold">
        {title}
      </h1>
      <p className="text-body-lg max-w-article">{description}</p>
      <Button asChild variant="primary-fill" size="large">
        <NextLink href={`/${language}`}>{action}</NextLink>
      </Button>
    </div>
  );
}
