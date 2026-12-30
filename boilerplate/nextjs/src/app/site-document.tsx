import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { PageFrame } from "@/components/page-frame";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeScript } from "@/components/theme-script";
import { siteIcon } from "@/site-settings";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
});

/** The metadata every page has, whatever its title and description */
export const siteMetadata: Metadata = { icons: siteIcon };

type SiteDocumentProps = {
  lang: string;
  /** Whether it's for an address that has no page */
  isNotFound?: boolean;
  children: ReactNode;
};

/**
 * The whole document around a page's content: fonts, styles, theme and page
 * frame. The root layout and `global-not-found.tsx` both use it, as Next.js
 * answers an address that has no page without the layout.
 */
export function SiteDocument({
  lang,
  isNotFound,
  children,
}: SiteDocumentProps) {
  return (
    <html
      lang={lang}
      className={`${inter.variable} ${poppins.variable}`}
      // MYDS scrolls smoothly to in-page links. This tells Next.js not to when
      // it moves to another page.
      data-scroll-behavior="smooth"
      // The theme script changes the class before React sees it
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="bg-bg-white text-txt-black-700 flex min-h-dvh flex-col">
        <ThemeProvider>
          <PageFrame lang={lang} isNotFound={isNotFound}>
            {children}
          </PageFrame>
        </ThemeProvider>
      </body>
    </html>
  );
}
