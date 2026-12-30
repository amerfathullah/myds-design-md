import type { ReactNode } from "react";
import { getDictionary, languages } from "@/dictionaries";
import { SiteFooter } from "./site-footer";
import { SiteMasthead } from "./site-masthead";
import { SiteNavbar } from "./site-navbar";
import { SkipLink } from "./skip-link";

type PageFrameProps = { lang: string; children: ReactNode };

/**
 * What every page has around its content, in the order MYDS sets: SkipLink,
 * Masthead, Navbar, the content in the page's one `<main>`, and Footer.
 */
export function PageFrame({ lang, children }: PageFrameProps) {
  const { site, skipLink, masthead, navbar, theme, footer, dashboard } =
    getDictionary(lang);
  const home = `/${lang}`;
  const links = [
    { href: home, label: navbar.home },
    { href: `${home}#included`, label: navbar.included },
  ];

  const dashboardLinks = [
    { href: `${home}/dashboard`, label: dashboard.title },
    { href: home, label: navbar.home },
  ];

  const otherLanguages = languages
    .filter((other) => other !== lang)
    .map((other) => ({ lang: other, ...getDictionary(other).language }));

  return (
    <>
      <SkipLink href="#main">{skipLink}</SkipLink>
      <SiteMasthead text={masthead} />
      <SiteNavbar
        siteName={site.name}
        homeHref={home}
        items={links}
        dashboardItems={dashboardLinks}
        languages={otherLanguages}
        names={{ navigation: navbar.navigation, menu: navbar.menu, theme }}
      />
      {/* Takes focus from the skip link, and isn't a Tab stop */}
      <main id="main" tabIndex={-1} className="grow">
        {children}
      </main>
      <SiteFooter
        agency={site.agency}
        linksTitle={footer.links}
        links={links}
        copyright={footer.copyright}
      />
    </>
  );
}
