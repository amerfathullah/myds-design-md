import "server-only";
import type { activityKinds } from "@/application-form";
import { getSampleDetails, sampleApplications } from "./sample-applications";

/** Every status an application can have, in the order the dashboard shows. */
export const statuses = [
  "new",
  "in-review",
  "approved",
  "rejected",
  "withdrawn",
] as const;

export type Status = (typeof statuses)[number];

/** A status to show the applications of, or `all` */
export type StatusFilter = Status | "all";

export type Application = {
  /** Different for each application */
  reference: string;
  applicant: string;
  /** An ISO 8601 date, such as `2026-05-28`, with or without a time */
  submitted: string;
  status: Status;
};

/** An application with what its own page shows as well */
export type ApplicationDetails = Application & {
  activity: (typeof activityKinds)[number];
  place: string;
  /** ISO 8601 dates */
  start: string;
  end: string;
};

export type ApplicationPage = {
  /** The page's applications, or none if the page is past the last one */
  applications: Application[];
  /** How many applications match the filter, on all pages together */
  matches: number;
  /** How many applications have each status, whatever the filter */
  totals: Record<Status, number>;
};

/** How many applications a page has, except the last, which may have fewer. */
export const pageSize = 10;

/**
 * REPLACE THIS: gets the dashboard's data. As shipped, it reads a fixed list of
 * made-up applications. Call your agency's API here instead, and return the
 * same shape. Nothing else has to change.
 *
 * It runs only on the server, so it can use secrets. Check here that whoever
 * asks may see the data, as nothing else does yet.
 */
export async function getApplications({
  status: wanted,
  page,
}: {
  status: StatusFilter;
  /** The first page is 1 */
  page: number;
}): Promise<ApplicationPage> {
  const matching = sampleApplications.filter(
    ({ status }) => wanted === "all" || status === wanted,
  );
  const totals = Object.fromEntries(
    statuses.map((each) => [
      each,
      sampleApplications.filter(({ status }) => status === each).length,
    ]),
  ) as Record<Status, number>;

  return {
    applications: matching.slice((page - 1) * pageSize, page * pageSize),
    matches: matching.length,
    totals,
  };
}

/**
 * REPLACE THIS: gets one application, for its own page, or nothing if there is
 * none with that reference. As shipped, it makes up the details.
 *
 * Check here too that whoever asks may see this one. A reference is easy to
 * guess, so knowing it isn't enough.
 */
export async function getApplication(
  reference: string,
): Promise<ApplicationDetails | undefined> {
  const application = sampleApplications.find(
    (each) => each.reference === reference,
  );
  return application && { ...application, ...getSampleDetails(application) };
}
