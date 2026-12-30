import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { PageFrame } from "@/components/page-frame";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeScript } from "@/components/theme-script";
import { languages } from "@/dictionaries";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
});

export const metadata: Metadata = { icons: "/logo.svg" };

/** Builds every page once per language. */
export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;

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
          <PageFrame lang={lang}>{children}</PageFrame>
        </ThemeProvider>
      </body>
    </html>
  );
}
