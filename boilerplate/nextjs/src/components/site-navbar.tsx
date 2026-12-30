"use client";

import {
  Navbar,
  NavbarAction,
  NavbarLogo,
  NavbarMenu,
  NavbarMenuItem,
} from "@amerfathullah/myds-react/navbar";
import NextLink from "next/link";
import { useRef } from "react";

export type PageLink = { href: string; label: string };

type SiteNavbarProps = {
  siteName: string;
  homeHref: string;
  items: PageLink[];
  /** Names that only screen readers announce */
  names: { navigation: string; menu: string };
};

export function SiteNavbar({
  siteName,
  homeHref,
  items,
  names,
}: SiteNavbarProps) {
  const menuToggle = useRef<HTMLButtonElement>(null);

  // Following a link doesn't reload the page, so the mobile menu would stay
  // open over it. Only its toggle can close it.
  function closeMenu() {
    if (menuToggle.current?.ariaExpanded === "true") menuToggle.current.click();
  }

  return (
    <Navbar>
      <NavbarLogo src="/logo.svg" alt="" href={homeHref}>
        {siteName}
      </NavbarLogo>
      <NavbarMenu aria-label={names.navigation}>
        {items.map(({ href, label }) => (
          <NavbarMenuItem key={href} href={href} asChild>
            <NextLink href={href} onClick={closeMenu}>
              {label}
            </NextLink>
          </NavbarMenuItem>
        ))}
      </NavbarMenu>
      <NavbarAction ref={menuToggle} aria-label={names.menu} />
    </Navbar>
  );
}
