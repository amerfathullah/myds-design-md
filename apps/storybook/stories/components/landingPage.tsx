import { Button, ButtonIcon } from "@amerfathullah/myds-react/button";
import {
  Footer,
  FooterLogo,
  FooterSection,
  SiteInfo,
  SiteLink,
  SiteLinkGroup,
} from "@amerfathullah/myds-react/footer";
import {
  FacebookIcon,
  InstagramIcon,
  Lock2Icon,
  LockFillIcon,
  PutrajayaIcon,
  SearchIcon,
  TwitterXIcon,
  YoutubeIcon,
} from "@amerfathullah/myds-react/icon";
import { Link } from "@amerfathullah/myds-react/link";
import {
  Masthead,
  MastheadContent,
  MastheadHeader,
  MastheadSection,
  MastheadTitle,
  MastheadTrigger,
} from "@amerfathullah/myds-react/masthead";
import {
  Navbar,
  NavbarAction,
  NavbarMenu,
  NavbarMenuDropdown,
  NavbarMenuItem,
} from "@amerfathullah/myds-react/navbar";
import { Skiplink } from "@amerfathullah/myds-react/skiplink";

import { clx } from "@amerfathullah/myds-react/utils";
import { useState } from "react";

const DemoMasthead = () => {
  return (
    <Masthead role="region" aria-labelledby="masthead-title">
      <MastheadHeader>
        <MastheadTitle id="masthead-title">
          Official Malaysian Government Website
        </MastheadTitle>
        <MastheadTrigger>Here's how you know</MastheadTrigger>
      </MastheadHeader>
      <MastheadContent>
        <MastheadSection
          icon={<PutrajayaIcon />}
          title="Official government websites end with .gov.my"
        >
          If the link does not end with <b>.gov.my</b>, exit the website
          immediately even if it looks similar.
        </MastheadSection>
        <MastheadSection
          icon={<Lock2Icon className="inline-block size-3.5" />}
          title="Secure websites use HTTPS"
        >
          Look for a lock (<LockFillIcon className="inline-block size-3.5" />)
          or https:// as an added precaution. If not present, do not share any
          sensitive information.
        </MastheadSection>
      </MastheadContent>
    </Masthead>
  );
};

const DemoNavbar = () => {
  const [showMenu, setMenu] = useState<boolean>(false);

  return (
    <Navbar>
      <NavbarMenu>
        <NavbarMenuItem href="#">Menu 1</NavbarMenuItem>
        <NavbarMenuItem href="#">Menu 2</NavbarMenuItem>
        <NavbarMenuItem href="#">Menu 3</NavbarMenuItem>
        <NavbarMenuItem href="#">Menu 4</NavbarMenuItem>
        <NavbarMenuItem href="#">Menu 5</NavbarMenuItem>
        <NavbarMenuItem href="#">Contact Us</NavbarMenuItem>

        <NavbarMenuDropdown title="Menu Dropdown">
          <NavbarMenuItem href="#">Submenu 1</NavbarMenuItem>
          <NavbarMenuItem href="#">Submenu 2</NavbarMenuItem>
          <NavbarMenuItem href="#">Submenu 3</NavbarMenuItem>
          <NavbarMenuItem href="#">Submenu 4</NavbarMenuItem>
          <NavbarMenuItem href="#">Submenu 5</NavbarMenuItem>
          <NavbarMenuItem href="#">Submenu 6</NavbarMenuItem>
          <NavbarMenuItem href="#">Submenu 7</NavbarMenuItem>
        </NavbarMenuDropdown>
      </NavbarMenu>
      <NavbarAction>
        {/* Button Search  : mobile hide if needed  */}
        <Button
          variant="default-ghost"
          iconOnly
          aria-label="Search"
          size={"small"}
        >
          <ButtonIcon>
            <SearchIcon />
          </ButtonIcon>
        </Button>
      </NavbarAction>
    </Navbar>
  );
};

const DemoFooter = () => {
  return (
    <Footer>
      <FooterSection>
        <SiteInfo>
          <div className="text-txt-black-900 flex items-center gap-x-2.5">
            <FooterLogo
              logoTitle={
                <p className="font-heading text-body-md font-semibold whitespace-nowrap">
                  Brand name
                </p>
              }
            />
          </div>
          <p className="text-txt-black-700 text-body-sm">
            Tower A, Floors 9, 10 & 11, ABC Corporate Center, No. 23, Jalan
            Teknologi 8, Precinct 5, Selangor, Malaysia
          </p>
          <p className="text-txt-black-900 text-body-sm font-semibold">
            Follow us
          </p>
          <div className="flex gap-3">
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <FacebookIcon className="text-txt-black-700" />
            </Link>
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <TwitterXIcon className="text-txt-black-700" />
            </Link>
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <InstagramIcon className="text-txt-black-700" />
            </Link>
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <YoutubeIcon className="text-txt-black-700" />
            </Link>
          </div>
        </SiteInfo>
        <SiteLinkGroup groupTitle="Title 1">
          <SiteLink href="#">Link 1 </SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
        </SiteLinkGroup>
        <SiteLinkGroup groupTitle="Title 2">
          <SiteLink href="#">Link 1 </SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
        </SiteLinkGroup>
        <SiteLinkGroup groupTitle="Title 3">
          <SiteLink href="#">Link 1 </SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
        </SiteLinkGroup>
        <SiteLinkGroup groupTitle="Title 4">
          <SiteLink href="#">Link 1 </SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
        </SiteLinkGroup>
      </FooterSection>
      <FooterSection className="text-txt-black-500 mx-auto flex w-full max-w-[1280px] flex-col justify-between border-none text-sm max-md:gap-4 md:max-lg:gap-4.5 lg:flex-row lg:gap-6">
        <div className="flex flex-col gap-3 lg:flex-row">
          <p>All Rights Reserved © </p>
          <p className="hidden lg:inline">|</p>
          <div className="text-txt-black-700 flex flex-grow flex-row gap-3">
            <a href="#">Disclaimer</a>
            <a href="#">Privacy Policy</a>
          </div>
        </div>
      </FooterSection>
    </Footer>
  );
};

export default function LandingPage() {
  return (
    <div>
      <Skiplink href="#main-content">Skip to main content</Skiplink>
      <DemoMasthead />
      <DemoNavbar />
      <main id="main-content" tabIndex={-1}>
        <section className="flex h-screen flex-col items-center justify-center">
          <div
            className={clx(
              "grid w-full pt-8 pb-8",
              "grid-cols-4 gap-4.5 px-4.5",
              "md:gap-6 md:px-6 md:max-lg:grid-cols-8",
              "max-w-[1280px] lg:mx-auto lg:grid-cols-12",
              "font-body",
            )}
          >
            <picture
              className={clx(
                "col-span-full mx-auto max-w-[740px] md:order-2",
                "md:max-lg:col-span-5 md:max-lg:col-start-4",
                "lg:col-span-5 lg:col-start-6",
              )}
            >
              <img
                alt=""
                src="/common/preview-2.svg"
                className="h-auto w-full"
              />
            </picture>
            <div
              className={clx(
                "max-auto col-span-full flex max-w-[640px] flex-col gap-4.5 md:order-1",
                "md:max-lg:col-span-3 md:max-lg:col-start-1",
                "lg:col-span-3 lg:col-start-2",
              )}
            >
              <p className="text-txt-primary text-body-sm font-semibold">
                Subtitle
              </p>
              <h1 className="font-heading text-heading-sm font-semibold">
                Title
              </h1>
              <p>
                Lorem ipsum dolor sit amet consectetur, adipisicing elit.
                Temporibus enim cupiditate doloribus quam ut perferendis illo
                quaerat architecto autem possimus recusandae corrupti commodi
                blanditiis, a impedit?
              </p>
              <Button>Click here</Button>
            </div>
          </div>
        </section>
      </main>
      <DemoFooter />
    </div>
  );
}
