import type { Metadata } from "next";
import { PageTrail } from "@/components/page-trail";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/terms">): Promise<Metadata> {
  const { site, terms } = getDictionary((await params).lang);
  return {
    title: `${terms.title} | ${site.name}`,
    description: terms.description,
  };
}

/** REPLACE THIS TEXT, in the dictionaries. It says only what to write there. */
export default async function TermsPage({
  params,
}: PageProps<"/[lang]/terms">) {
  const { lang } = await params;
  const { navbar, breadcrumb, terms: text } = getDictionary(lang);

  return (
    <div className="page-container flex flex-col gap-8 py-12">
      <PageTrail
        name={breadcrumb}
        parents={[{ href: `/${lang}`, label: navbar.home }]}
        current={text.title}
      />
      <article className="max-w-article flex flex-col gap-6">
        <h1 className="text-heading-md text-txt-black-900 font-semibold">
          {text.title}
        </h1>
        <p className="text-body-lg">{text.description}</p>
        {text.sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-2">
            <h2 className="text-body-xl text-txt-black-900 font-body font-semibold">
              {section.title}
            </h2>
            <p>{section.text}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
