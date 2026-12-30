import type { Metadata } from "next";
import { PageTrail } from "@/components/page-trail";
import { getDictionary, isLanguage } from "@/dictionaries";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { ButtonExamples } from "../examples/buttons";
import { DataExamples } from "../examples/data";
import type { ExamplesProps } from "../examples/example";
import { FeedbackExamples } from "../examples/feedback";
import { InputExamples } from "../examples/inputs";
import { NavigationExamples } from "../examples/navigation";
import { OverlayExamples } from "../examples/overlays";
import { PageLevelExamples } from "../examples/page-level";
import { SelectionExamples } from "../examples/selection";
import { type Group, groupNames, groups } from "../groups";
import { getComponentsText } from "../text";

type Props = PageProps<"/[lang]/components/[group]">;

const examples: Record<Group, ComponentType<ExamplesProps>> = {
  buttons: ButtonExamples,
  inputs: InputExamples,
  selection: SelectionExamples,
  feedback: FeedbackExamples,
  navigation: NavigationExamples,
  data: DataExamples,
  overlays: OverlayExamples,
  page: PageLevelExamples,
};

export function generateStaticParams() {
  return groupNames.map((group) => ({ group }));
}

/** A group that isn't here has no page */
export const dynamicParams = false;

function getGroup(group: string): Group {
  if (!Object.hasOwn(groups, group)) notFound();
  return group as Group;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, group } = await params;
  const { title, description } =
    getComponentsText(lang).groups[getGroup(group)];
  return {
    title: `${title} | ${getDictionary(lang).site.name}`,
    description,
    // Search engines leave it out
    robots: { index: false, follow: false },
  };
}

export default async function GroupPage({ params }: Props) {
  const { lang, group: slug } = await params;
  const group = getGroup(slug);
  if (!isLanguage(lang)) notFound();
  const { navbar, breadcrumb } = getDictionary(lang);
  const text = getComponentsText(lang);
  const Examples = examples[group];

  return (
    <div className="page-container flex flex-col gap-8 py-12">
      <PageTrail
        name={breadcrumb}
        parents={[
          { href: `/${lang}`, label: navbar.home },
          { href: `/${lang}/components`, label: text.title },
        ]}
        current={text.groups[group].title}
      />
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-md text-txt-black-900 font-semibold">
          {text.groups[group].title}
        </h1>
        <p className="text-body-lg">{text.groups[group].description}</p>
      </div>
      <Examples lang={lang} guide={text.guide} />
    </div>
  );
}
