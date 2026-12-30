"use client";

import { Button } from "@amerfathullah/myds-react/button";
import { Input } from "@amerfathullah/myds-react/input";
import { Label } from "@amerfathullah/myds-react/label";
import {
  type ComponentProps,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { signIn, type SignInResult } from "@/auth";
import type { Dictionary } from "@/dictionaries";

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
  const form = useRef<HTMLFormElement>(null);

  const emailError = errors.email && text.email.errors[errors.email];
  const passwordError =
    errors.password && text.password.errors[errors.password];

  // Moves to the first field with an error, which has a screen reader say it.
  // Sent with Enter from that field, there's nowhere to move, so the error is
  // announced instead. On a page that arrives with errors, the browser has
  // already moved, because of `autoFocus`.
  const [initialResult] = useState(result);
  const [announcedResult, setAnnouncedResult] = useState<SignInResult>();
  useEffect(() => {
    if (result === initialResult) return;
    const field = form.current?.querySelector<HTMLElement>(
      "[aria-invalid=true]",
    );
    if (field && field === document.activeElement) setAnnouncedResult(result);
    else field?.focus();
  }, [result, initialResult]);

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
        type="email"
        autoComplete="username"
        defaultValue={email}
        label={text.email.label}
        isFirstError={!!emailError}
        error={emailError}
      />
      <Field
        name="password"
        type="password"
        autoComplete="current-password"
        label={text.password.label}
        isFirstError={!emailError && !!passwordError}
        error={passwordError}
      />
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
        {!isSending &&
          announcedResult === result &&
          (emailError ?? passwordError)}
      </p>
    </form>
  );
}

type FieldProps = Omit<ComponentProps<typeof Input>, "id" | "size"> & {
  name: string;
  label: string;
  /** What's wrong with it, if anything */
  error?: string;
  /** Whether to focus it on a page that arrives with errors */
  isFirstError: boolean;
};

/** A labelled field, with its error under it, tied to it for screen readers. */
function Field({ name, label, error, isFirstError, ...props }: FieldProps) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        size="medium"
        required
        invalid={!!error}
        aria-describedby={error && errorId}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- Only after an error
        autoFocus={isFirstError}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-body-sm text-txt-danger">
          {error}
        </p>
      )}
    </div>
  );
}
