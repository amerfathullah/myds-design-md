"use server";

import { redirect } from "next/navigation";
import { getLanguage, getText } from "@/form-data";
import { isEmail } from "@/is-email";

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

/** What the registration form shows once it comes back. Never the password. */
export type RegisterResult = {
  /** The screen to show: the form, or the one that asks for the code */
  screen: "details" | "code";
  /** What was filled in, so that it needn't be filled in again */
  name: string;
  email: string;
  hasAgreed: boolean;
  /** What's wrong with each field, by the dictionary's name for it */
  errors: {
    name?: "missing";
    email?: "missing" | "malformed";
    password?: "missing" | "short";
    terms?: "missing";
    code?: "missing" | "malformed";
  };
};

/**
 * REPLACE THIS: creates no account, and SENDS NO CODE. As shipped, it looks at
 * whether the fields are filled in and well formed, and TAKES ANY 6 DIGITS FOR
 * THE CODE. It keeps nothing that was typed.
 *
 * Create the account with your agency's identity provider instead, where the
 * comments below say.
 */
export async function register(
  previous: RegisterResult,
  form: FormData,
): Promise<RegisterResult> {
  const lang = getLanguage(form);
  const step = getText(form, "step");

  if (step === "change-email")
    return { ...previous, screen: "details", errors: {} };

  if (step === "code") {
    const code = getText(form, "code");
    if (!code) return { ...previous, errors: { code: "missing" } };
    if (!/^\d{6}$/.test(code))
      return { ...previous, errors: { code: "malformed" } };

    // NOTHING IS CHECKED HERE. Check that this is the code you sent, and limit
    // how many times someone can get it wrong. Take the account it's for from
    // your session, not from `previous`, which the browser sends.

    redirect(`/${lang}/login`);
  }

  const name = getText(form, "name").trim();
  const email = getText(form, "email");
  const password = getText(form, "password");
  const hasAgreed = form.has("terms");

  const errors: RegisterResult["errors"] = {};
  if (!name) errors.name = "missing";
  if (!email) errors.email = "missing";
  else if (!isEmail(email)) errors.email = "malformed";
  if (!password) errors.password = "missing";
  else if (password.length < 12) errors.password = "short";
  if (!hasAgreed) errors.terms = "missing";
  const isValid = Object.keys(errors).length === 0;

  // NOTHING IS CREATED OR SENT HERE. Once the details are valid, create the
  // account, unconfirmed, and send a code to `email`. Go to the code's screen
  // even if the address has an account already, so that nobody can use this
  // form to find out who has one.

  const screen = isValid ? "code" : "details";
  return { screen, name, email, hasAgreed, errors };
}
