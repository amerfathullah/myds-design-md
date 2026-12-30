"use client";

import { Lock2Icon, PutrajayaIcon } from "@amerfathullah/myds-react/icon";
import {
  Masthead,
  MastheadContent,
  MastheadHeader,
  MastheadSection,
  MastheadTitle,
  MastheadTrigger,
} from "@amerfathullah/myds-react/masthead";
import type { Dictionary } from "@/dictionaries";

/** Shows the Malaysia flag, so only an official government service may use it. */
export function SiteMasthead({ text }: { text: Dictionary["masthead"] }) {
  return (
    <Masthead>
      <MastheadHeader>
        <MastheadTitle>{text.title}</MastheadTitle>
        <MastheadTrigger>{text.trigger}</MastheadTrigger>
      </MastheadHeader>
      <MastheadContent>
        <MastheadSection icon={<PutrajayaIcon />} title={text.domain.title}>
          {text.domain.text}
        </MastheadSection>
        <MastheadSection icon={<Lock2Icon />} title={text.https.title}>
          {text.https.text}
        </MastheadSection>
      </MastheadContent>
    </Masthead>
  );
}
