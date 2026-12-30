"use client";

import {
  SummaryListBody,
  SummaryListDetail,
  SummaryListRow,
  SummaryListTerm,
} from "@amerfathullah/myds-react/summary-list";
import type { ReactNode } from "react";

type FactListProps = {
  /** The `id` of the heading that names the list */
  labelledBy: string;
  facts: { term: string; detail: ReactNode }[];
};

/** What an application says, a line for each fact. */
export function FactList({ labelledBy, facts }: FactListProps) {
  return (
    <SummaryListBody aria-labelledby={labelledBy}>
      {facts.map(({ term, detail }) => (
        <SummaryListRow key={term}>
          {/* Starts at the edge when it wraps, as on phones */}
          <SummaryListTerm className="text-start max-sm:min-w-28">
            {term}
          </SummaryListTerm>
          <SummaryListDetail className="wrap-anywhere whitespace-pre-line">
            {detail}
          </SummaryListDetail>
        </SummaryListRow>
      ))}
    </SummaryListBody>
  );
}
