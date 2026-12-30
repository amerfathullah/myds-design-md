import type { ReactNode } from "react";
import { getDictionary, languages } from "@/dictionaries";
import { SiteFooter } from "./site-footer";
import { SiteMasthead } from "./site-masthead";
import { SiteNavbar } from "./site-navbar";
import { SkipLink } from "./skip-link";

type PageFrameProps = {
  lang: string;
  /** Whether it's for an address that has no page */
  isNotFound?: boolean;
  children: ReactNode;
};

/**
 * What every page has around its content, in the order MYDS sets: SkipLink,
 * Masthead, Navbar, the content in the page's one `<main>`, and Footer.
 */
export function PageFrame({ lang, isNotFound, children }: PageFrameProps) {
  const {
    site,
    skipLink,
    masthead,
    navbar,
    theme,
    footer,
    home: landing,
    login,
    dashboard,
  } = getDictionary(lang);
  const home = `/${lang}`;
  const links = [
    { href: home, label: navbar.home },
    // A section of the landing page. Remove this link if you remove that.
    { href: `${home}#how-it-works`, label: landing.howItWorks.title },
    { href: `${home}/login`, label: login.title },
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
        lang={lang}
        dashboardItems={dashboardLinks}
        languages={otherLanguages}
        isNotFound={isNotFound}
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
