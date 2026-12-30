"use client";

import {
  Navbar,
  NavbarAction,
  NavbarLogo,
  NavbarMenu,
  NavbarMenuItem,
} from "@amerfathullah/myds-react/navbar";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { Dictionary } from "@/dictionaries";
import { LanguageLinks, type LanguageOption } from "./language-links";
import { SectionLink } from "./section-link";
import { SiteThemeSwitch } from "./site-theme-switch";

export type PageLink = { href: string; label: string };

type SiteNavbarProps = {
  siteName: string;
  homeHref: string;
  items: PageLink[];
  /** The page's own language */
  lang: string;
  /** What the dashboard shows in place of `items` */
  dashboardItems: PageLink[];
  /** The languages to offer, which leave out the page's own */
  languages: LanguageOption[];
  /** Whether it's for an address that has no page */
  isNotFound?: boolean;
  /** Names that only screen readers announce */
  names: { navigation: string; menu: string; theme: Dictionary["theme"] };
};

export function SiteNavbar({
  siteName,
  homeHref,
  items,
  lang,
  dashboardItems,
  languages,
  isNotFound,
  names,
}: SiteNavbarProps) {
  // Without the query or the hash
  const path = usePathname();
  // `/en/dashboard` is an empty part, the language, then the page
  const isDashboard = path.split("/")[2] === "dashboard";
  const menuToggle = useRef<HTMLButtonElement>(null);

  // Following a link doesn't reload the page, so the mobile menu would stay
  // open over it. Only its toggle can close it.
  function closeMenu() {
    if (menuToggle.current?.ariaExpanded === "true") menuToggle.current.click();
  }

  return (
    <Navbar>
      <NavbarLogo
        src="/logo.svg"
        alt=""
        href={homeHref}
        // Makes room for the controls on phones: smaller text for the name, and
        // less of the wide gap beside it
        className="max-sm:*:text-body-sm max-sm:-mr-5"
      >
        {siteName}
      </NavbarLogo>
      <NavbarMenu aria-label={names.navigation}>
        {(isDashboard ? dashboardItems : items).map(({ href, label }) => (
          <NavbarMenuItem key={href} href={href} asChild>
            <SectionLink
              href={href}
              onClick={closeMenu}
              aria-current={href === path ? "page" : undefined}
              // A line under the label of the link to the page people are on.
              // An underline, as the link itself fills the row in the mobile menu
              className="aria-[current=page]:decoration-txt-primary aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4"
            >
              {label}
            </SectionLink>
          </NavbarMenuItem>
        ))}
      </NavbarMenu>
      <NavbarAction ref={menuToggle} aria-label={names.menu}>
        <LanguageLinks
          lang={lang}
          options={languages}
          isNotFound={isNotFound}
        />
        <SiteThemeSwitch names={names.theme} />
      </NavbarAction>
    </Navbar>
  );
}
