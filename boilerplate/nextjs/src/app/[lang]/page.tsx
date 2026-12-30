import type { Metadata } from "next";
import { Button } from "@/components/button";
import { getDictionary } from "@/dictionaries";

// Sends an address such as `/foo.bar`, which isn't a language, to the not-found
// page. Keep it out of the layout: there, a page below with its own
// `generateStaticParams` would answer 404 for every address it doesn't list.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { site, home } = getDictionary((await params).lang);
  return {
    title: `${home.title} | ${site.name}`,
    description: home.description,
  };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { title, description, action, included } = getDictionary(
    (await params).lang,
  ).home;

  return (
    <div className="page-container flex flex-col gap-8 py-16">
      <section className="flex flex-col items-start gap-6">
        <h1 className="text-heading-md text-txt-black-900 max-w-article font-semibold">
          {title}
        </h1>
        <p className="text-body-lg max-w-article">{description}</p>
        <Button asChild variant="primary-fill" size="large">
          <a href="#included">{action}</a>
        </Button>
      </section>

      <section id="included" className="flex flex-col gap-6">
        <h2 className="text-heading-sm text-txt-black-900 font-semibold">
          {included.title}
        </h2>
        <ul className="page-grid">
          {[included.frame, included.text, included.tests].map((item) => (
            <li
              key={item.title}
              className="border-otl-gray-200 col-span-4 flex flex-col gap-2 rounded-lg border p-6"
            >
              <h3 className="text-heading-xs text-txt-black-900 font-semibold">
                {item.title}
              </h3>
              <p className="text-body-md">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
