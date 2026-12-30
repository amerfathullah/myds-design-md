"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amerfathullah/myds-react/breadcrumb";
import {
  Details,
  DetailsContent,
  DetailsTrigger,
} from "@amerfathullah/myds-react/details";
import { InsetText } from "@amerfathullah/myds-react/inset-text";
import { Link } from "@amerfathullah/myds-react/link";

export default function StandardPageTemplate() {
  return (
    <div className="page-container flex flex-col gap-8 py-12">
      <Breadcrumb>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Permits</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Who can apply</BreadcrumbPage>
        </BreadcrumbItem>
      </Breadcrumb>
      <div className="page-grid">
        <article className="max-w-article col-span-full flex flex-col gap-6 lg:col-span-8">
          <header className="flex flex-col gap-4">
            <h1 className="font-heading text-heading-md text-txt-black-900 font-semibold">
              Who can apply
            </h1>
            <p className="text-body-lg text-txt-black-700">
              Check that you can apply for a permit, and what you need before
              you start.
            </p>
            <p className="text-body-sm text-txt-black-500">
              Last updated: <time dateTime="2026-12-01">1 December 2026</time>
            </p>
          </header>
          <div className="rich-text">
            <h2>Before you apply</h2>
            <p>You can apply for a permit if you:</p>
            <ul>
              <li>are 18 or older</li>
              <li>organise the activity yourself, or for an organisation</li>
              <li>apply at least 14 days before the activity</li>
            </ul>
          </div>
          <InsetText>
            You can&apos;t change an application once you have sent it.
          </InsetText>
          <div className="rich-text">
            <h2>What you need</h2>
            <ol>
              <li>The dates and the place of the activity</li>
              <li>A plan of the place, as a PDF or an image</li>
              <li>An email address, for the decision</li>
            </ol>
          </div>
          <Details>
            <DetailsTrigger>What should the plan show?</DetailsTrigger>
            <DetailsContent>
              Show the entrances, the exits and where people will gather. A
              drawing by hand is enough if it is clear.
            </DetailsContent>
          </Details>
        </article>
        <aside
          aria-labelledby="related"
          className="border-otl-gray-200 col-span-full flex h-fit flex-col gap-4 border-t pt-6 lg:col-span-4 lg:border-t-0 lg:pt-0"
        >
          <h2
            id="related"
            className="font-heading text-heading-xs text-txt-black-900 font-semibold"
          >
            Related pages
          </h2>
          <ul className="flex flex-col gap-2">
            {["How to apply", "Fees", "Follow your application"].map(
              (title) => (
                <li key={title}>
                  <Link href="#" underline="always" primary>
                    {title}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
