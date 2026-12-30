import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { ApplicationTasks, type Task } from "@/components/application-tasks";
import { Backlink } from "@/components/backlink";
import { FactList } from "@/components/fact-list";
import { SectionHeading } from "@/components/section-link";
import { StatusTag } from "@/components/status-tag";
import { WithdrawButton } from "@/components/withdraw-button";
import { getApplication } from "@/data/applications";
import { getDictionary } from "@/dictionaries";

type Props = PageProps<"/[lang]/dashboard/[reference]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, reference } = await params;
  const { site, application: text } = getDictionary(lang);
  return {
    title: `${text.title.replace("{reference}", reference)} | ${site.name}`,
    description: text.description,
  };
}

export default async function ApplicationPage({ params }: Props) {
  const { lang, reference } = await params;
  const { application: text, apply, dashboard } = getDictionary(lang);
  const application = await getApplication(reference);
  if (!application) notFound();

  const { status } = application;
  const isDecided = status === "approved" || status === "rejected";
  // Until someone starts on it, or it's withdrawn, there's something to do
  const isWaiting = status === "new";
  const canWithdraw = isWaiting || status === "in-review";

  // Written here, as the server and a browser can write a date differently
  const format = new Intl.DateTimeFormat(`${lang}-MY`, {
    dateStyle: "long",
    timeZone: "Asia/Kuala_Lumpur",
  });
  const date = (value: string) => format.format(new Date(value));

  const facts = [
    {
      term: dashboard.columns.status,
      detail: <StatusTag status={status} names={dashboard.statuses} />,
    },
    { term: dashboard.columns.applicant, detail: application.applicant },
    {
      term: dashboard.columns.submitted,
      detail: date(application.submitted),
    },
    {
      term: apply.fields.activity,
      detail: apply.activities[application.activity],
    },
    { term: apply.fields.place, detail: application.place },
    { term: apply.fields.start, detail: date(application.start) },
    { term: apply.fields.end, detail: date(application.end) },
  ];

  const statusOf = (isDone: boolean) =>
    isDone ? text.tasks.completed : text.tasks.incomplete;
  const tasks: Task[] = [
    {
      ...text.tasks.details,
      href: `/${lang}/dashboard/${reference}#details`,
      isDone: !isWaiting,
      status: statusOf(!isWaiting),
    },
    {
      ...text.tasks.terms,
      href: `/${lang}/terms`,
      isDone: !isWaiting,
      status: statusOf(!isWaiting),
    },
    {
      ...text.tasks.decision,
      isDone: isDecided,
      status: isDecided ? text.tasks.completed : text.tasks.notYet,
    },
  ];

  return (
    <div className="page-container flex flex-col items-start gap-8 py-12">
      <Backlink asChild>
        <NextLink href={`/${lang}/dashboard`}>{text.back}</NextLink>
      </Backlink>
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-md text-txt-black-900 font-semibold">
          {text.title.replace("{reference}", reference)}
        </h1>
        <p className="text-body-lg">{text.description}</p>
      </div>
      <div className="grid w-full items-start gap-12 lg:grid-cols-2">
        <section className="flex flex-col gap-2">
          <SectionHeading id="details" className={headingClass}>
            {text.details}
          </SectionHeading>
          <FactList labelledBy="details" facts={facts} />
        </section>
        {status !== "withdrawn" && (
          <section className="flex flex-col gap-2">
            <h2 id="tasks" className={headingClass}>
              {text.tasks.title}
            </h2>
            <ApplicationTasks labelledBy="tasks" tasks={tasks} />
          </section>
        )}
      </div>
      {canWithdraw && (
        <WithdrawButton reference={reference} text={text.withdraw} />
      )}
    </div>
  );
}

const headingClass = "text-heading-2xs text-txt-black-900 font-semibold";
