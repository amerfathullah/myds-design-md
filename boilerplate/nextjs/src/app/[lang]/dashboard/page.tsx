import type { Metadata } from "next";
import NextLink from "next/link";
import { signOut } from "@/auth";
import { ApplicationList } from "@/components/application-list";
import { ApplicationTotals } from "@/components/application-totals";
import { Button } from "@/components/button";
import { Callout, CalloutContent, CalloutTitle } from "@/components/callout";
import {
  getApplications,
  pageSize,
  type StatusFilter,
  statuses,
} from "@/data/applications";
import { getDictionary } from "@/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/dashboard">): Promise<Metadata> {
  const { site, dashboard } = getDictionary((await params).lang);
  return {
    title: `${dashboard.title} | ${site.name}`,
    description: dashboard.description,
  };
}

export default async function DashboardPage({
  params,
  searchParams,
}: PageProps<"/[lang]/dashboard">) {
  const { lang } = await params;
  const { dashboard: text } = getDictionary(lang);
  const { status, page, applications, matches, totals } = await getView(
    await searchParams,
  );

  const counts = statuses.map((status) => ({ status, count: totals[status] }));
  const all = counts.reduce((sum, { count }) => sum + count, 0);

  // Written here, as the server and a browser can write a date differently
  const date = new Intl.DateTimeFormat(`${lang}-MY`, {
    dateStyle: "medium",
    timeZone: "Asia/Kuala_Lumpur",
  });

  return (
    <div className="page-container flex flex-col gap-8 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-heading-md text-txt-black-900 font-semibold">
            {text.title}
          </h1>
          <p className="text-body-lg max-w-article">{text.description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="primary-fill" size="medium">
            <NextLink href={`/${lang}/apply`}>{text.apply}</NextLink>
          </Button>
          <form action={signOut}>
            <input type="hidden" name="lang" value={lang} />
            <Button type="submit" variant="default-outline" size="medium">
              {text.signOut}
            </Button>
          </form>
        </div>
      </div>
      <Callout variant="warning">
        <CalloutTitle>{text.notice.title}</CalloutTitle>
        <CalloutContent>{text.notice.text}</CalloutContent>
      </Callout>
      <ApplicationTotals
        totals={[{ status: "all", count: all }, ...counts]}
        text={text}
      />
      <ApplicationList
        statuses={statuses}
        status={status}
        page={page}
        pageSize={pageSize}
        matches={matches}
        applications={applications.map((application) => ({
          ...application,
          date: date.format(new Date(application.submitted)),
        }))}
        text={text}
      />
    </div>
  );
}

type Query = Awaited<PageProps<"/[lang]/dashboard">["searchParams"]>;

/**
 * The applications that the address's query, such as `?status=new&page=2`, asks
 * for. A missing status means all of them, and a missing or invalid page means
 * the first. An invalid status means the first page of them all.
 */
async function getView(query: Query) {
  const status: StatusFilter | undefined =
    query.status === undefined
      ? "all"
      : statuses.find((each) => each === query.status);
  if (!status) return getFirstPage("all");

  const isPage =
    typeof query.page === "string" && /^[1-9]\d{0,8}$/.test(query.page);
  if (!isPage) return getFirstPage(status);

  const page = Number(query.page);
  const view = await getApplications({ status, page });
  // Past the last page
  if (view.applications.length === 0) return getFirstPage(status);
  return { status, page, ...view };
}

async function getFirstPage(status: StatusFilter) {
  return { status, page: 1, ...(await getApplications({ status, page: 1 })) };
}
