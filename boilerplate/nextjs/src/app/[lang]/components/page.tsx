import type { Metadata } from "next";
import NextLink from "next/link";
import { Callout, CalloutContent, CalloutTitle } from "@/components/callout";
import { Link } from "@/components/link";
import { getDictionary } from "@/dictionaries";
import { getName, groupNames, groups } from "./groups";
import { getComponentsText } from "./text";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/components">): Promise<Metadata> {
  const { lang } = await params;
  const { title, description } = getComponentsText(lang);
  return {
    title: `${title} | ${getDictionary(lang).site.name}`,
    description,
    // Search engines leave it out
    robots: { index: false, follow: false },
  };
}

export default async function ComponentsPage({
  params,
}: PageProps<"/[lang]/components">) {
  const { lang } = await params;
  const text = getComponentsText(lang);

  return (
    <div className="page-container flex flex-col gap-8 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-md text-txt-black-900 font-semibold">
          {text.title}
        </h1>
        <p className="text-body-lg">{text.description}</p>
      </div>
      <Callout variant="warning">
        <CalloutTitle>{text.notice.title}</CalloutTitle>
        <CalloutContent>{text.notice.text}</CalloutContent>
      </Callout>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {groupNames.map((group) => (
          <section
            key={group}
            className="border-otl-gray-200 flex flex-col gap-3 rounded-lg border p-6"
          >
            <h2 className="text-body-lg font-body font-semibold">
              <Link asChild primary underline="always">
                <NextLink href={`/${lang}/components/${group}`}>
                  {text.groups[group].title}
                </NextLink>
              </Link>
            </h2>
            <p className="text-body-sm">{text.groups[group].description}</p>
            <ul className="text-body-sm flex flex-col gap-2">
              {groups[group].map((component) => (
                <li key={component}>
                  <Link asChild underline="hover">
                    <NextLink
                      href={`/${lang}/components/${group}#${component}`}
                    >
                      {getName(component)}
                    </NextLink>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
