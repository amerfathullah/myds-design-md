import type { Errors } from "@/application-form";
import type { Dictionary } from "@/dictionaries";

/** What to show beside a field, if something is wrong with it */
export function getErrorText(
  { errors: texts }: Dictionary["apply"],
  errors: Errors,
  field: keyof Errors,
): string | undefined {
  const error = errors[field];
  return error && (texts[field] as Record<string, string>)[error];
}
