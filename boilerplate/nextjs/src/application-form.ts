import type { Dictionary } from "@/dictionaries";
import { isEmail } from "@/is-email";

// The application's questions, and what makes an answer valid. The form checks
// each step in the browser with this, and the server checks it all again.

export const applicantKinds = ["self", "organisation"] as const;
export const activityKinds = [
  "event",
  "filming",
  "market",
  "exhibition",
] as const;

/** Malaysia's states and federal territories, by names both languages use */
export const places = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Kuala Lumpur",
  "Labuan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Putrajaya",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
];

export const longestDescription = 200;
export const planTypes = [".pdf", ".jpg", ".jpeg", ".png"];
/** In bytes. `next.config.ts` limits everything the form sends. */
export const largestPlan = 4 * 1024 * 1024;

/** What someone has filled in. An empty answer isn't given yet. */
export type Answers = {
  name: string;
  email: string;
  kind: "" | (typeof applicantKinds)[number];
  organisation: string;
  activity: "" | (typeof activityKinds)[number];
  place: string;
  /** As `2026-12-31` */
  start: string;
  end: string;
  description: string;
  plan?: File;
  notes: string;
};

export const noAnswers: Answers = {
  name: "",
  email: "",
  kind: "",
  organisation: "",
  activity: "",
  place: "",
  start: "",
  end: "",
  description: "",
  notes: "",
};

export type Step = "applicant" | "activity" | "documents";

/** The steps that ask questions, in order, with the answers each asks for */
export const steps: { step: Step; fields: (keyof Answers)[] }[] = [
  { step: "applicant", fields: ["name", "email", "kind", "organisation"] },
  {
    step: "activity",
    fields: ["activity", "place", "start", "end", "description"],
  },
  { step: "documents", fields: ["plan", "notes"] },
];

type ErrorTexts = Dictionary["apply"]["errors"];

/** What's wrong with each answer, by the dictionary's name for it */
export type Errors = {
  [Field in keyof ErrorTexts]?: keyof ErrorTexts[Field];
};

/** What's wrong with the answers. One with nothing wrong is left out. */
export function getErrors(answers: Answers): Errors {
  const errors: Errors = {};

  if (!answers.name.trim()) errors.name = "missing";
  if (!answers.email) errors.email = "missing";
  else if (!isEmail(answers.email)) errors.email = "malformed";
  if (!answers.kind) errors.kind = "missing";
  if (answers.kind === "organisation" && !answers.organisation.trim())
    errors.organisation = "missing";

  if (!answers.activity) errors.activity = "missing";
  if (!places.includes(answers.place)) errors.place = "missing";
  if (!isDate(answers.start)) errors.start = "missing";
  else if (answers.start < today()) errors.start = "past";
  if (!isDate(answers.end)) errors.end = "missing";
  else if (answers.end < answers.start) errors.end = "early";
  if (!answers.description.trim()) errors.description = "missing";
  else if (answers.description.length > longestDescription)
    errors.description = "long";

  const { plan } = answers;
  if (!plan) errors.plan = "missing";
  else if (!planTypes.some((type) => plan.name.toLowerCase().endsWith(type)))
    errors.plan = "type";
  else if (plan.size > largestPlan) errors.plan = "size";

  return errors;
}

/** The first step with an error in it, if any */
export function findStep(errors: Errors) {
  return steps.find(({ fields }) => fields.some((field) => field in errors))
    ?.step;
}

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

/** Today in Malaysia, wherever this runs, as `2026-12-31` */
export function today() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
  }).format(new Date());
}
