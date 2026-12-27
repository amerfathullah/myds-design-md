import "@/app/global.css";
import { RootProvider } from "fumadocs-ui/provider/next";
import { RosettaProvider } from "@/locales/_client";
import en from "@/locales/en";
import ms from "@/locales/ms";
import { getRosetta } from "@/locales/_server";
import type { Metadata } from "next";
import { AutoToast, Skiplink } from "@/components/myds";
import { ThemeBridge } from "@/components/theme-bridge";
import { i18nUI } from "@/app/[lang]/layout.config";

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = (await params) as { lang: "en" | "ms" };
  const { t } = getRosetta(lang);

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
    openGraph: {
      title: t("metadata.title"),
      description: t("metadata.description"),
      siteName: t("metadata.openGraph.url.index"),
      type: "website",
      images: [
        {
          url: t("metadata.openGraph.images.1.url"),
          alt: t("metadata.openGraph.images.1.alt"),
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function RootLayout({
  params,
  children,
}: LayoutProps<"/[lang]">) {
  const { lang } = (await params) as { lang: "en" | "ms" };
  const { t } = getRosetta(lang);

  return (
    <RootProvider i18n={i18nUI.provider(lang)}>
      {/* Every live ThemeSwitch reads and sets the site theme */}
      <ThemeBridge>
        <RosettaProvider locales={{ en, ms }}>
          {/* Each page's content has the id Fumadocs gives a docs page's */}
          <Skiplink href="#nd-page">{t("common.skipToContent")}</Skiplink>
          <AutoToast
            closeLabel={t("common.close")}
            viewportLabel={`${t("common.notifications")} ({hotkey})`}
            announceLabel={t("common.notification")}
          />
          {children}
        </RosettaProvider>
      </ThemeBridge>
    </RootProvider>
  );
}
