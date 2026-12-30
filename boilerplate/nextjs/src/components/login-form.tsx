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
  const [result, send] = useActionState(
    signIn,
    untouched,
    // Where a browser without scripts posts the form. Without it, an address
    // that ends in `#main`, from the skip link, keeps focus from the errors.
    `/${lang}/login`,
  );
  const { email, errors } = result;
  const form = useRef<HTMLFormElement>(null);

  // Moves to the first field with an error. On a page that arrives with
  // errors, the browser already has, because of `autoFocus`.
  const [initialResult] = useState(result);
  useEffect(() => {
    if (result === initialResult) return;
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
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
        isFirstError={!!errors.email}
        error={errors.email && text.email.errors[errors.email]}
      />
      <Field
        name="password"
        type="password"
        autoComplete="current-password"
        label={text.password.label}
        isFirstError={!errors.email && !!errors.password}
        error={errors.password && text.password.errors[errors.password]}
      />
      <Button
        type="submit"
        variant="primary-fill"
        size="medium"
        className="mt-4 w-full justify-center"
      >
        {text.action}
      </Button>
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
