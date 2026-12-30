import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply/apply-form";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/apply">): Promise<Metadata> {
  const { site, apply } = getDictionary((await params).lang);
  return {
    title: `${apply.title} | ${site.name}`,
    description: apply.description,
  };
}

export default async function ApplyPage({
  params,
}: PageProps<"/[lang]/apply">) {
  const { lang } = await params;
  const { apply } = getDictionary(lang);

  return (
    <div className="page-container py-12">
      <ApplyForm lang={lang} text={apply} />
    </div>
  );
}
