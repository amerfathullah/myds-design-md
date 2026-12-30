import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[...missing]">): Promise<Metadata> {
  const { site, notFound } = getDictionary((await params).lang);
  return {
    title: `${notFound.title} | ${site.name}`,
    description: notFound.description,
  };
}

/** Takes every address under a language that has no page of its own. */
export default function MissingPage() {
  notFound();
}
