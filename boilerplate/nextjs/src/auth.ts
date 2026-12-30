"use server";

import { notFound, redirect } from "next/navigation";
import { isLanguage } from "@/dictionaries";

/** What the login form shows once it comes back. Never the password. */
export type SignInResult = {
  /** What was typed, so that it needn't be typed again */
  email: string;
  /** What's wrong with each field, by the dictionary's name for it */
  errors: { email?: "missing" | "malformed"; password?: "missing" };
};

/**
 * REPLACE THIS: signs nobody in. As shipped, IT CHECKS NO PASSWORD AND LETS
 * EVERYONE THROUGH. It only looks at whether the fields are filled in and the
 * email is well formed, then goes to the dashboard. It sets no session, and
 * keeps nothing that was typed.
 *
 * Call your agency's identity provider here instead, where the comment below
 * says. That alone doesn't close the dashboard, which anyone can open by its
 * address until `getApplications` checks who asks.
 */
export async function signIn(
  _previous: SignInResult,
  form: FormData,
): Promise<SignInResult> {
  const lang = getLanguage(form);
  const email = getText(form, "email");
  const password = getText(form, "password");

  const errors: SignInResult["errors"] = {};
  if (!email) errors.email = "missing";
  else if (!isEmail(email)) errors.email = "malformed";
  if (!password) errors.password = "missing";
  if (errors.email || errors.password) return { email, errors };

  // NOTHING IS CHECKED HERE. Check `email` and `password` with your identity
  // provider and start a session, before this sends the visitor on.

  redirect(`/${lang}/dashboard`);
}

/** Signs out: goes to the login page. End the session here once there is one. */
export async function signOut(form: FormData) {
  redirect(`/${getLanguage(form)}/login`);
}

/** The language of the page a form was on, which it sends as `lang`. */
function getLanguage(form: FormData) {
  const lang = getText(form, "lang");
  // Anyone can send a form here, with anything in it
  if (!isLanguage(lang)) notFound();
  return lang;
}

function getText(form: FormData, field: string) {
  const value = form.get(field);
  return typeof value === "string" ? value : "";
}

/** Whether it looks like `name@example.com`. It may still not exist. */
function isEmail(value: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value);
}
