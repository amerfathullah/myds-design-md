"use client";

import {
  Footer,
  FooterLogo,
  FooterSection,
  SiteInfo,
  SiteLink,
  SiteLinkGroup,
} from "@amerfathullah/myds-react/footer";
import Image from "next/image";
import NextLink from "next/link";
import type { PageLink } from "./site-navbar";
import { useSectionLinks } from "./use-section-links";

type SiteFooterProps = {
  agency: string;
  linksTitle: string;
  links: PageLink[];
  copyright: string;
};

export function SiteFooter({
  agency,
  linksTitle,
  links,
  copyright,
}: SiteFooterProps) {
  const followSection = useSectionLinks();

  return (
    <Footer>
      <FooterSection className="w-full">
        <SiteInfo>
          <FooterLogo
            logo={<Image src="/logo.svg" alt="" width={32} height={32} />}
            logoTitle={agency}
          />
        </SiteInfo>
        <SiteLinkGroup groupTitle={linksTitle}>
          {links.map(({ href, label }) => (
            <SiteLink key={href} asChild>
              <NextLink
                href={href}
                onNavigate={(event) => followSection(event, href)}
              >
                {label}
              </NextLink>
            </SiteLink>
          ))}
        </SiteLinkGroup>
      </FooterSection>
      <p className="text-txt-black-700 max-w-content mx-auto w-full">
        © {agency}. {copyright}.
      </p>
    </Footer>
  );
}
