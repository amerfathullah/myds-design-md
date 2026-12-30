import type { ReactNode } from "react";
import { getComponentsText } from "@/app/[lang]/components/text";
import { getDictionary, languages } from "@/dictionaries";
import { SiteFooter } from "./site-footer";
import { SiteMasthead } from "./site-masthead";
import { SiteNavbar } from "./site-navbar";
import { SiteToasts } from "./site-toasts";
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
    home,
    login,
    apply,
    dashboard,
    toasts,
  } = getDictionary(lang);
  const homeHref = `/${lang}`;
  const links = [
    { href: homeHref, label: navbar.home },
    // A section of the landing page. Remove this link if you remove that.
    { href: `${homeHref}#how-it-works`, label: home.howItWorks.title },
    { href: `${homeHref}/apply`, label: apply.title },
    { href: `${homeHref}/login`, label: login.title },
  ];

  const dashboardLinks = [
    { href: `${homeHref}/dashboard`, label: dashboard.title },
    { href: homeHref, label: navbar.home },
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
        homeHref={homeHref}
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
        links={[
          ...links,
          // Remove this link when you delete the components pages
          {
            href: `${homeHref}/components`,
            label: getComponentsText(lang).title,
          },
        ]}
        copyright={footer.copyright}
      />
      <SiteToasts text={toasts} />
    </>
  );
}
