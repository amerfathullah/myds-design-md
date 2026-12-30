"use client";

import { Button } from "@amerfathullah/myds-react/button";
import {
  SummaryList,
  SummaryListHeader,
} from "@amerfathullah/myds-react/summary-list";
import { type Answers, type Step, steps } from "@/application-form";
import type { Dictionary } from "@/dictionaries";
import { FactList } from "../fact-list";

type ReviewProps = {
  lang: string;
  text: Dictionary["apply"];
  answers: Answers;
  /** Goes back to a step, to change its answers */
  onChange: (step: Step) => void;
};

/** Every answer, by step, with a way back to change each step's. */
export function Review({ lang, text, answers, onChange }: ReviewProps) {
  const date = new Intl.DateTimeFormat(`${lang}-MY`, {
    dateStyle: "long",
    timeZone: "UTC",
  });

  /** An answer as people read it */
  function show(field: keyof Answers) {
    const { kind, activity, start, end, plan } = answers;
    if (field === "kind") return kind && text.kinds[kind].label;
    if (field === "activity") return activity && text.activities[activity];
    if (field === "start") return date.format(new Date(start));
    if (field === "end") return date.format(new Date(end));
    if (field === "plan") return plan?.name;
    return answers[field] || text.notGiven;
  }

  return (
    <div className="flex flex-col gap-8">
      {steps.map(({ step, fields }) => (
        <SummaryList key={step} className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <SummaryListHeader asChild>
              <h3 id={`review-${step}`}>{text.steps[step]}</h3>
            </SummaryListHeader>
            <Button
              type="button"
              variant="primary-ghost"
              size="small"
              aria-describedby={`review-${step}`}
              onClick={() => onChange(step)}
            >
              {text.change}
            </Button>
          </div>
          <FactList
            labelledBy={`review-${step}`}
            facts={fields
              .filter(
                (field) =>
                  field !== "organisation" || answers.kind === "organisation",
              )
              .map((field) => ({
                term: text.fields[field],
                detail: show(field),
              }))}
          />
        </SummaryList>
      ))}
    </div>
  );
}
