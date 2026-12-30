"use client";

import {
  type ColumnDef,
  DataTable,
} from "@amerfathullah/myds-react/data-table";
import { Link } from "@amerfathullah/myds-react/link";
import { AutoPagination } from "@amerfathullah/myds-react/pagination";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@amerfathullah/myds-react/tabs";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Application, Status, StatusFilter } from "@/data/applications";
import type { Dictionary } from "@/dictionaries";
import { StatusTag } from "./status-tag";

/** An application, with its date as the page's language writes it */
export type ApplicationRow = Application & { date: string };

type ApplicationListProps = {
  /** The statuses to filter by, in order */
  statuses: readonly Status[];
  /** What it's filtered by */
  status: StatusFilter;
  /** The page it's on, how many applications a page has, and how many match */
  page: number;
  pageSize: number;
  matches: number;
  applications: ApplicationRow[];
  text: Dictionary["dashboard"];
};

/**
 * A page of applications in a table, with tabs that filter them by status. The
 * address holds the filter and the page, so choosing another goes to another
 * address, and the server sends what it shows.
 */
export function ApplicationList({
  statuses,
  status,
  page,
  pageSize,
  matches,
  applications,
  text,
}: ApplicationListProps) {
  const router = useRouter();
  const pathname = usePathname();

  const pages = Math.max(1, Math.ceil(matches / pageSize));

  function show(view: { status: StatusFilter; page: number }) {
    const query = new URLSearchParams();
    if (view.status !== "all") query.set("status", view.status);
    if (view.page > 1) query.set("page", String(view.page));
    // Keeps the visitor's place in the page
    router.push(query.size ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  const oneLine = { className: { cell: "whitespace-nowrap" } };
  const columns: ColumnDef<ApplicationRow>[] = [
    {
      accessorKey: "reference",
      header: text.columns.reference,
      // `pathname` is the dashboard's address
      cell: ({ row }) => (
        <Link asChild primary underline="always">
          <NextLink href={`${pathname}/${row.original.reference}`}>
            {row.original.reference}
          </NextLink>
        </Link>
      ),
      meta: oneLine,
    },
    {
      accessorKey: "applicant",
      header: text.columns.applicant,
      // Only long names wrap on phones, where the table scrolls sideways
      meta: { className: { cell: "min-w-40" } },
    },
    {
      accessorKey: "date",
      header: text.columns.submitted,
      meta: oneLine,
    },
    {
      accessorKey: "status",
      header: text.columns.status,
      cell: ({ row }) => (
        <StatusTag status={row.original.status} names={text.statuses} />
      ),
    },
  ];

  return (
    <section className="flex flex-col gap-4">
      <h2
        id="applications"
        className="text-heading-sm text-txt-black-900 font-semibold"
      >
        {text.applications}
      </h2>
      <Tabs
        variant="pill"
        value={status}
        onValueChange={(status) =>
          show({ status: status as StatusFilter, page: 1 })
        }
        // The arrow keys only move between tabs. Enter or Space chooses one,
        // so that passing over a tab doesn't load it.
        activationMode="manual"
        className="flex flex-col gap-4"
      >
        {/* Wraps onto more rows on phones */}
        <TabsList aria-labelledby="applications" className="flex-wrap">
          <TabsTrigger value="all">{text.all}</TabsTrigger>
          {statuses.map((status) => (
            <TabsTrigger key={status} value={status}>
              {text.statuses[status]}
            </TabsTrigger>
          ))}
        </TabsList>
        {/* Announced when it changes, as the table itself isn't */}
        <output className="text-body-sm">
          {text.found
            .replace("{matches}", String(matches))
            .replace("{page}", String(page))
            .replace("{pages}", String(pages))}
        </output>
        <TabsContent value={status} className="flex flex-col gap-6">
          <DataTable
            aria-labelledby="applications"
            columns={columns}
            data={applications}
            emptyState={text.noMatches}
          />
          {pages > 1 && (
            <AutoPagination
              aria-label={text.pagination.name}
              page={page}
              limit={pageSize}
              count={matches}
              onPageChange={(page) => show({ status, page })}
              previousLabel={text.pagination.previous}
              nextLabel={text.pagination.next}
              pageLabel={(page) =>
                text.pagination.page.replace("{page}", String(page))
              }
              ellipsisLabel={text.pagination.more}
            />
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
