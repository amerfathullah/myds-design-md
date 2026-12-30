import { languages } from "@/dictionaries";
import { SiteDocument, siteMetadata } from "../site-document";

export const metadata = siteMetadata;

/** Builds every page once per language. */
export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  return <SiteDocument lang={lang}>{children}</SiteDocument>;
}
