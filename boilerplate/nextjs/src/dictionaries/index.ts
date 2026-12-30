import { notFound } from "next/navigation";
import { en } from "./en";
import { ms } from "./ms";

/** The English text sets the shape. A key another language lacks is a type error. */
export type Dictionary = typeof en;

/** One dictionary per language. The key is the first part of the address. */
const dictionaries = { en, ms } satisfies Record<string, Dictionary>;

export type Language = keyof typeof dictionaries;

export const languages = Object.keys(dictionaries) as Language[];

export function isLanguage(lang: string): lang is Language {
  return Object.hasOwn(dictionaries, lang);
}

/** The text of the language in the address, `/[lang]/…`. */
export function getDictionary(lang: string): Dictionary {
  if (!isLanguage(lang)) notFound();
  return dictionaries[lang];
}
