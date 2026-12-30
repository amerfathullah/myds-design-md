import { activityKinds, places } from "@/application-form";
import type { Application, ApplicationDetails } from "./applications";

/**
 * Made-up applications, newest first, for the dashboard to show until it has
 * real ones. "Contoh" is Malay for "example". Nobody has withdrawn one, so that
 * status shows the dashboard with nothing to list.
 *
 * Don't put real people's records here. This file is part of your source code.
 */
export const sampleApplications: Application[] = (
  [
    ["SAMPLE-0028", "Amirah Contoh", "2026-05-29", "new"],
    ["SAMPLE-0027", "Wei Ming Contoh", "2026-05-28", "in-review"],
    ["SAMPLE-0026", "Jenab Contoh", "2026-05-27", "new"],
    ["SAMPLE-0025", "Ridzuan Contoh", "2026-05-25", "new"],
    ["SAMPLE-0024", "Devi Contoh", "2026-05-24", "new"],
    ["SAMPLE-0023", "Salmah Contoh", "2026-05-20", "approved"],
    ["SAMPLE-0022", "Hui Min Contoh", "2026-05-19", "new"],
    ["SAMPLE-0021", "Azlan Contoh", "2026-05-16", "in-review"],
    ["SAMPLE-0020", "Laimi Contoh", "2026-05-15", "new"],
    ["SAMPLE-0019", "Ganesh Contoh", "2026-05-13", "new"],
    ["SAMPLE-0018", "Farah Contoh", "2026-05-08", "rejected"],
    ["SAMPLE-0017", "Chee Keong Contoh", "2026-05-07", "new"],
    ["SAMPLE-0016", "Zainab Contoh", "2026-05-05", "in-review"],
    ["SAMPLE-0015", "Unding Contoh", "2026-05-02", "new"],
    ["SAMPLE-0014", "Priya Contoh", "2026-05-01", "approved"],
    ["SAMPLE-0013", "Faizal Contoh", "2026-04-27", "new"],
    ["SAMPLE-0012", "Siew Lan Contoh", "2026-04-25", "in-review"],
    ["SAMPLE-0011", "Rosnah Contoh", "2026-04-24", "new"],
    ["SAMPLE-0010", "Arvind Contoh", "2026-04-18", "approved"],
    ["SAMPLE-0009", "Nurul Contoh", "2026-04-16", "new"],
    ["SAMPLE-0008", "Kok Leong Contoh", "2026-04-13", "in-review"],
    ["SAMPLE-0007", "Dayang Contoh", "2026-04-12", "rejected"],
    ["SAMPLE-0006", "Suresh Contoh", "2026-04-07", "approved"],
    ["SAMPLE-0005", "Hafiz Contoh", "2026-04-05", "in-review"],
    ["SAMPLE-0004", "Mei Ling Contoh", "2026-04-04", "approved"],
    ["SAMPLE-0003", "Jugah Contoh", "2026-03-31", "in-review"],
    ["SAMPLE-0002", "Kavitha Contoh", "2026-03-28", "rejected"],
    ["SAMPLE-0001", "Aisyah Contoh", "2026-03-26", "approved"],
  ] as const
).map(([reference, applicant, submitted, status]) => ({
  reference,
  applicant,
  submitted,
  status,
}));

const day = 24 * 60 * 60 * 1000;

/** Made-up details, which are the same each time an application is opened */
export function getSampleDetails({
  reference,
  submitted,
}: Application): Omit<ApplicationDetails, keyof Application> {
  const number = Number(reference.replace("SAMPLE-", ""));
  const inDays = (days: number) =>
    new Date(Date.parse(submitted) + days * day).toISOString().slice(0, 10);
  return {
    activity: activityKinds[number % activityKinds.length]!,
    place: places[number % places.length]!,
    start: inDays(30),
    end: inDays(30 + (number % 3)),
  };
}
