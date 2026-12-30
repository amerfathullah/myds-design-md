import {
  ClockIcon,
  DocumentAddIcon,
  GlobeIcon,
} from "@amerfathullah/myds-react/icon";
import type { Dictionary } from "@/dictionaries";

type LandingHighlightsProps = { text: Dictionary["home"]["highlights"] };

/** What a citizen can do with the service. */
export function LandingHighlights({ text }: LandingHighlightsProps) {
  const highlights = [
    { ...text.apply, Icon: DocumentAddIcon },
    { ...text.follow, Icon: ClockIcon },
    { ...text.language, Icon: GlobeIcon },
  ];

  return (
    <section aria-labelledby="highlights" className="flex flex-col gap-6">
      <h2
        id="highlights"
        className="text-heading-sm text-txt-black-900 font-semibold"
      >
        {text.title}
      </h2>
      <ul className="page-grid">
        {highlights.map(({ Icon, ...highlight }) => (
          <li
            key={highlight.title}
            className="border-otl-gray-200 col-span-4 flex flex-col gap-2 rounded-lg border p-6"
          >
            <Icon aria-hidden className="text-txt-black-700 mb-2 size-6" />
            <h3 className="text-heading-xs text-txt-black-900 font-semibold">
              {highlight.title}
            </h3>
            <p className="text-body-md">{highlight.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
