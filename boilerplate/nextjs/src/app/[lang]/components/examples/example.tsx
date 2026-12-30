"use client";

import { Link } from "@amerfathullah/myds-react/link";
import type { ReactNode } from "react";
import type { Language } from "@/dictionaries";
import { type ComponentName, getGuide, getName } from "../groups";

export type ExamplesProps = {
  lang: Language;
  /** Names the link to a component's guide */
  guide: string;
};

type ComponentExamplesProps = ExamplesProps & {
  component: ComponentName;
  children: ReactNode;
};

/** One component: its name, its guide and its examples. */
export function ComponentExamples({
  component,
  lang,
  guide,
  children,
}: ComponentExamplesProps) {
  const name = getName(component);
  return (
    <section
      // The tests look for each component by this
      id={component}
      aria-labelledby={`${component}-name`}
      className="border-otl-gray-200 flex scroll-mt-16 flex-col gap-6 border-t pt-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id={`${component}-name`}
          className="text-heading-2xs text-txt-black-900 font-semibold"
        >
          {name}
        </h2>
        <Link
          href={getGuide(component, lang)}
          primary
          underline="always"
          className="text-body-sm"
        >
          {guide.replace("{component}", name)}
        </Link>
      </div>
      {children}
    </section>
  );
}

type ExampleProps = {
  /** What it shows, such as "Sizes" */
  title: string;
  /** Lays its children out in a row that wraps, and not in a column */
  isRow?: boolean;
  children: ReactNode;
};

/** One thing about a component, such as its sizes. */
export function Example({ title, isRow, children }: ExampleProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-body-sm text-txt-black-500 font-body font-medium">
        {title}
      </h3>
      <div
        className={
          isRow
            ? "flex flex-wrap items-center gap-3"
            : "flex max-w-(--breakpoint-md) flex-col gap-4"
        }
      >
        {children}
      </div>
    </div>
  );
}
