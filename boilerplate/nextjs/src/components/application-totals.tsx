import type { Dictionary } from "@/dictionaries";
import type { StatusFilter } from "@/data/applications";

type ApplicationTotalsProps = {
  totals: { status: StatusFilter; count: number }[];
  text: Dictionary["dashboard"];
};

export function ApplicationTotals({ totals, text }: ApplicationTotalsProps) {
  return (
    <section aria-labelledby="totals" className="flex flex-col gap-4">
      <h2
        id="totals"
        className="text-heading-sm text-txt-black-900 font-semibold"
      >
        {text.totals}
      </h2>
      <ul className="page-grid">
        {totals.map(({ status, count }) => (
          <li
            key={status}
            className="border-otl-gray-200 col-span-2 flex flex-col gap-1 rounded-lg border p-4"
          >
            <span className="text-body-sm">
              {status === "all" ? text.all : text.statuses[status]}
            </span>
            <span className="font-heading text-heading-sm text-txt-black-900 font-semibold">
              {count}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
