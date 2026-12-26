// The page chevron-rotation.test.mjs renders in Chromium: an Accordion with a
// closed and an open item, two Mastheads, the second opened by the test, and a
// Navbar with two dropdowns. The `group` query parameter, when given, puts
// them all in a consumer's `<div class="group" data-state="open">`.
// `data-test` names what the test reads. The test bundles this file with
// esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../react/src/components/accordion";
import {
  Masthead,
  MastheadContent,
  MastheadHeader,
  MastheadSection,
  MastheadTitle,
  MastheadTrigger,
} from "../../react/src/components/masthead";
import {
  Navbar,
  NavbarAction,
  NavbarLogo,
  NavbarMenu,
  NavbarMenuDropdown,
  NavbarMenuItem,
} from "../../react/src/components/navbar";
import { PutrajayaIcon } from "../../react/src/icons/putrajaya";

window.ready = false;

const masthead = (at) => (
  <Masthead>
    <MastheadHeader>
      <MastheadTitle>Official Malaysian Government Website</MastheadTitle>
      <MastheadTrigger data-test={`masthead-${at}`}>
        Here's how you know
      </MastheadTrigger>
    </MastheadHeader>
    <MastheadContent>
      <MastheadSection
        icon={<PutrajayaIcon />}
        title="Official government websites end with .gov.my"
      >
        If the link does not end with .gov.my, exit the website.
      </MastheadSection>
    </MastheadContent>
  </Masthead>
);

function Page() {
  useEffect(() => void (window.ready = true), []);
  const parts = (
    <>
      {masthead("closed")}
      {masthead("open")}
      <Navbar>
        <NavbarLogo
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"
          alt=""
        >
          Agency
        </NavbarLogo>
        <NavbarMenu>
          {["closed", "open"].map((at) => (
            <NavbarMenuDropdown key={at} title={`Dropdown ${at}`}>
              <NavbarMenuItem href={`#${at}`}>Link {at}</NavbarMenuItem>
            </NavbarMenuDropdown>
          ))}
        </NavbarMenu>
        <NavbarAction data-test="toggle" />
      </Navbar>
      <Accordion type="multiple" defaultValue={["open"]}>
        {["closed", "open"].map((at) => (
          <AccordionItem key={at} value={at}>
            <AccordionTrigger data-test={`accordion-${at}`}>
              Item {at}
            </AccordionTrigger>
            <AccordionContent>Content {at}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
  return new URLSearchParams(location.search).has("group") ? (
    <div className="group" data-state="open">
      {parts}
    </div>
  ) : (
    parts
  );
}

createRoot(document.getElementById("root")).render(<Page />);
