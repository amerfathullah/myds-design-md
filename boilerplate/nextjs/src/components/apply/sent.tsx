"use client";

import { Button } from "@amerfathullah/myds-react/button";
import {
  Callout,
  CalloutContent,
  CalloutTitle,
} from "@amerfathullah/myds-react/callout";
import { CheckCircleIcon } from "@amerfathullah/myds-react/icon";
import {
  Panel,
  PanelContent,
  PanelDetail,
  PanelIcon,
  PanelLabel,
  PanelTitle,
} from "@amerfathullah/myds-react/panel";
import NextLink from "next/link";
import type { RefObject } from "react";
import type { Dictionary } from "@/dictionaries";

type SentProps = {
  lang: string;
  text: Dictionary["apply"]["sent"];
  reference: string;
  /** Takes focus as this replaces the form */
  heading: RefObject<HTMLHeadingElement | null>;
};

/** What replaces the form once the application is sent. */
export function Sent({ lang, text, reference, heading }: SentProps) {
  return (
    <div className="mx-auto flex w-full max-w-(--breakpoint-md) flex-col items-start gap-8">
      <Panel variant="success">
        <PanelIcon>
          <CheckCircleIcon />
        </PanelIcon>
        <PanelTitle asChild>
          <h1
            ref={heading}
            tabIndex={-1}
            className="focus-visible:outline-hidden"
          >
            {text.title}
          </h1>
        </PanelTitle>
        <PanelContent>
          <PanelLabel>{text.reference}</PanelLabel>
          <PanelDetail size="large">{reference}</PanelDetail>
        </PanelContent>
      </Panel>
      {/* Remove this once applications are saved */}
      <Callout variant="warning">
        <CalloutTitle>{text.notice.title}</CalloutTitle>
        <CalloutContent>{text.notice.text}</CalloutContent>
      </Callout>
      <div className="flex flex-col gap-2">
        <h2 className="text-body-xl text-txt-black-900 font-body font-semibold">
          {text.next.title}
        </h2>
        <p>{text.next.text}</p>
      </div>
      <Button asChild variant="default-outline" size="medium">
        <NextLink href={`/${lang}/dashboard`}>{text.dashboard}</NextLink>
      </Button>
    </div>
  );
}
