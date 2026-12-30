import type { Dictionary } from "@/dictionaries";
import { SectionHeading } from "./section-link";

type LandingHowItWorksProps = { text: Dictionary["home"]["howItWorks"] };

/** The steps from signing in to a decision. The page frame links to it. */
export function LandingHowItWorks({ text }: LandingHowItWorksProps) {
  return (
    <section aria-labelledby="how-it-works" className="flex flex-col gap-6">
      <SectionHeading
        id="how-it-works"
        className="text-heading-sm text-txt-black-900 font-semibold"
      >
        {text.title}
      </SectionHeading>
      <ol className="page-grid">
        {[text.signIn, text.send, text.decision].map((step, index) => (
          <li key={step.title} className="col-span-4 flex gap-4">
            <span className="border-otl-gray-300 text-body-md text-txt-black-900 flex size-8 shrink-0 items-center justify-center rounded-full border font-semibold">
              {index + 1}
            </span>
            <div className="flex flex-col gap-2">
              <h3 className="text-heading-xs text-txt-black-900 font-semibold">
                {step.title}
              </h3>
              <p className="text-body-md">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
