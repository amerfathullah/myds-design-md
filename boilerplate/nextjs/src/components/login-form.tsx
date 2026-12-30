"use client";

import { Button } from "@amerfathullah/myds-react/button";
import { Input } from "@amerfathullah/myds-react/input";
import { useActionState } from "react";
import { signIn, type SignInResult } from "@/auth";
import type { Dictionary } from "@/dictionaries";
import { Field } from "./field";
import { useFirstError } from "./use-first-error";

type LoginFormProps = { lang: string; text: Dictionary["login"] };

const untouched: SignInResult = { email: "", errors: {} };

/**
 * Sends what's typed to `signIn` on the server, and shows the errors it
 * returns. It works before the page's scripts load too, and without them: the
 * browser then posts the form itself, and gets the page back with the errors.
 */
export function LoginForm({ lang, text }: LoginFormProps) {
  const [result, send, isSending] = useActionState(
    signIn,
    untouched,
    // Where a browser without scripts posts the form. Without it, an address
    // that ends in `#main`, from the skip link, keeps focus from the errors.
    `/${lang}/login`,
  );
  const { email, errors } = result;
  const { form, isAnnounced } = useFirstError(result);

  const emailError = errors.email && text.email.errors[errors.email];
  const passwordError =
    errors.password && text.password.errors[errors.password];

  return (
    <form
      ref={form}
      action={send}
      // The browser's own messages are in its language, not the page's
      noValidate
      className="flex flex-col gap-4"
    >
      {/* Not `signIn.bind(null, lang)`: made anew each time this renders, that
          hangs the server when a browser posts the form without scripts */}
      <input type="hidden" name="lang" value={lang} />
      <Field
        name="email"
        label={text.email.label}
        error={emailError}
        isFirstError={!!emailError}
      >
        {(control) => (
          <Input
            {...control}
            type="email"
            autoComplete="username"
            defaultValue={email}
          />
        )}
      </Field>
      <Field
        name="password"
        label={text.password.label}
        error={passwordError}
        isFirstError={!emailError && !!passwordError}
      >
        {(control) => (
          <Input {...control} type="password" autoComplete="current-password" />
        )}
      </Field>
      <Button
        type="submit"
        variant="primary-fill"
        size="medium"
        className="mt-4 w-full justify-center"
      >
        {text.action}
      </Button>
      {/* Always here, as an alert that arrives with its text may go unheard.
          Emptied while sending, so that the same error again is a change. */}
      <p role="alert" className="sr-only">
        {!isSending && isAnnounced && (emailError ?? passwordError)}
      </p>
    </form>
  );
}
