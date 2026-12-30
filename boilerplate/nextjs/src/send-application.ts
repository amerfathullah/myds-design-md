"use server";

import {
  activityKinds,
  type Answers,
  applicantKinds,
  type Errors,
  getErrors,
} from "@/application-form";
import { getText } from "@/form-data";

export type SendResult = { reference: string } | { errors: Errors };

/**
 * REPLACE THIS: sends nothing, and KEEPS NOTHING. As shipped, it checks the
 * answers again, throws them away with the file, and gives everyone the same
 * reference number.
 *
 * Save the application where the comment below says, and return its number.
 */
export async function sendApplication(form: FormData): Promise<SendResult> {
  const kind = getText(form, "kind");
  const activity = getText(form, "activity");
  const plan = form.get("plan");
  const answers: Answers = {
    name: getText(form, "name"),
    email: getText(form, "email"),
    kind: applicantKinds.find((each) => each === kind) ?? "",
    organisation: getText(form, "organisation"),
    activity: activityKinds.find((each) => each === activity) ?? "",
    place: getText(form, "place"),
    start: getText(form, "start"),
    end: getText(form, "end"),
    description: getText(form, "description"),
    plan: plan instanceof File ? plan : undefined,
    notes: getText(form, "notes"),
  };

  // The browser has checked these, but anyone can send anything here
  const errors = getErrors(answers);
  if (Object.keys(errors).length > 0) return { errors };

  // NOTHING IS SAVED HERE. Check who is signed in, look at what's in the file
  // and not only its name, then save `answers` and return the number they got.

  return { reference: "SAMPLE-0000" };
}
