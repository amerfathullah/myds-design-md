import { notFound } from "next/navigation";
import { isLanguage } from "@/dictionaries";

// What the functions that receive forms share. Anyone can send a form to them,
// with anything in it, so nothing here trusts what it reads.

/** The language of the page a form was on, which it sends as `lang`. */
export function getLanguage(form: FormData) {
  const lang = getText(form, "lang");
  if (!isLanguage(lang)) notFound();
  return lang;
}

/** What was typed in a field, or nothing if it isn't text. */
export function getText(form: FormData, field: string) {
  const value = form.get(field);
  return typeof value === "string" ? value : "";
}
