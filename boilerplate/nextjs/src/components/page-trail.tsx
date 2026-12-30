"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amerfathullah/myds-react/breadcrumb";
import NextLink from "next/link";
import { Fragment } from "react";
import type { PageLink } from "./site-navbar";

type PageTrailProps = {
  /** Names it for screen readers */
  name: string;
  /** The pages above this one, from the top */
  parents: PageLink[];
  /** This page's own title */
  current: string;
};

/** Where a page sits in the site, with links to the pages above it. */
export function PageTrail({ name, parents, current }: PageTrailProps) {
  return (
    <Breadcrumb aria-label={name}>
      {parents.map(({ href, label }) => (
        <Fragment key={href}>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href={href}>{label}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
        </Fragment>
      ))}
      <BreadcrumbItem>
        <BreadcrumbPage>{current}</BreadcrumbPage>
      </BreadcrumbItem>
    </Breadcrumb>
  );
}
