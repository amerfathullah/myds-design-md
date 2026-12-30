"use client";

import { Button } from "@amerfathullah/myds-react/button";
import {
  ClockIcon,
  DocumentAddIcon,
  GlobeIcon,
} from "@amerfathullah/myds-react/icon";

export default function LandingPageTemplate() {
  return (
    <div className="page-container flex flex-col gap-8 py-16">
      <Hero />
      <Highlights />
      <HowItWorks />
    </div>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero" className="flex flex-col items-start gap-6">
      <h1
        id="hero"
        className="font-heading text-heading-md text-txt-black-900 max-w-article font-semibold"
      >
        Service name
      </h1>
      <p className="text-body-lg text-txt-black-700 max-w-article">
        Apply for a permit online, and follow your application until it is
        decided.
      </p>
      <Button asChild variant="primary-fill" size="large">
        <a href="#">Start your application</a>
      </Button>
    </section>
  );
}

const highlights = [
  {
    Icon: DocumentAddIcon,
    title: "Apply at any time",
    text: "Send your application online, day or night, without visiting an office.",
  },
  {
    Icon: ClockIcon,
    title: "Follow your application",
    text: "See whether it is new, in review or decided.",
  },
  {
    Icon: GlobeIcon,
    title: "Use your language",
    text: "Switch between English and Malay on any page.",
  },
];

function Highlights() {
  return (
    <section aria-labelledby="highlights" className="flex flex-col gap-6">
      <h2
        id="highlights"
        className="font-heading text-heading-sm text-txt-black-900 font-semibold"
      >
        What you can do
      </h2>
      <ul className="page-grid">
        {highlights.map(({ Icon, title, text }) => (
          <li
            key={title}
            className="border-otl-gray-200 col-span-4 flex flex-col gap-2 rounded-lg border p-6"
          >
            <Icon aria-hidden className="text-txt-black-700 mb-2 size-6" />
            <h3 className="font-heading text-heading-xs text-txt-black-900 font-semibold">
              {title}
            </h3>
            <p className="text-body-md text-txt-black-700">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const steps = [
  { title: "Sign in", text: "Use your email address and password." },
  {
    title: "Send your application",
    text: "Answer the questions about your permit, check your answers and send them.",
  },
  {
    title: "Get a decision",
    text: "An officer reviews your application. Sign in again to see the decision.",
  },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="flex flex-col gap-6">
      <h2
        id="how-it-works"
        className="font-heading text-heading-sm text-txt-black-900 font-semibold"
      >
        How it works
      </h2>
      <ol className="page-grid">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="col-span-4 flex gap-4">
            <span className="border-otl-gray-300 text-body-md text-txt-black-900 flex size-8 shrink-0 items-center justify-center rounded-full border font-semibold">
              {index + 1}
            </span>
            <div className="flex flex-col gap-2">
              <h3 className="font-heading text-heading-xs text-txt-black-900 font-semibold">
                {title}
              </h3>
              <p className="text-body-md text-txt-black-700">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
