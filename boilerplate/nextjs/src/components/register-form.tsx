"use client";

import { Button } from "@amerfathullah/myds-react/button";
import {
  Callout,
  CalloutContent,
  CalloutTitle,
} from "@amerfathullah/myds-react/callout";
import { Checkbox } from "@amerfathullah/myds-react/checkbox";
import { Input } from "@amerfathullah/myds-react/input";
import { InputOTP, InputOTPSlot } from "@amerfathullah/myds-react/input-otp";
import { Label } from "@amerfathullah/myds-react/label";
import { Link } from "@amerfathullah/myds-react/link";
import { PasswordInput } from "@amerfathullah/myds-react/password-input";
import NextLink from "next/link";
import {
  type ReactNode,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { register, type RegisterResult } from "@/auth";
import type { Dictionary } from "@/dictionaries";
import { Field, FieldError } from "./field";
import { useFirstError } from "./use-first-error";

type RegisterFormProps = {
  lang: string;
  text: Dictionary["register"];
  emailText: Dictionary["login"]["email"];
};

const untouched: RegisterResult = {
  screen: "details",
  name: "",
  email: "",
  hasAgreed: false,
  errors: {},
};

/**
 * Creates an account, in two screens: the person's details, then the code sent
 * to their email address. Both send what's typed to `register` on the server,
 * which says what to show next.
 */
export function RegisterForm({ lang, text, emailText }: RegisterFormProps) {
  const [result, send, isSending] = useActionState(
    register,
    untouched,
    `/${lang}/register`,
  );
  const screen = { lang, text, result, send, isSending };

  // The button that led to the other screen is gone, so the keyboard goes to
  // that screen's heading, which a screen reader then announces
  const heading = useRef<HTMLHeadingElement>(null);
  const [initialScreen] = useState(result.screen);
  const shownScreen = useRef(initialScreen);
  useEffect(() => {
    if (shownScreen.current === result.screen) return;
    shownScreen.current = result.screen;
    heading.current?.focus();
  }, [result.screen]);

  const isCode = result.screen === "code";
  return (
    <div className="flex w-full max-w-100 flex-col gap-8">
      <div className="flex flex-col gap-4 text-center">
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-heading-md text-txt-black-900 rounded-xs font-semibold focus-visible:outline-hidden"
        >
          {isCode ? text.code.title : text.title}
        </h1>
        <p className="text-body-md wrap-break-word">
          {isCode
            ? text.code.description.replace("{email}", result.email)
            : text.description}
        </p>
      </div>
      {isCode ? (
        <CodeScreen {...screen} />
      ) : (
        <DetailsScreen {...screen} emailText={emailText} />
      )}
    </div>
  );
}

type ScreenProps = {
  lang: string;
  text: Dictionary["register"];
  result: RegisterResult;
  send: (form: FormData) => void;
  isSending: boolean;
};

function DetailsScreen({
  lang,
  text,
  emailText,
  result,
  send,
  isSending,
}: ScreenProps & Pick<RegisterFormProps, "emailText">) {
  const { name, email, hasAgreed, errors } = result;
  const { form, isAnnounced } = useFirstError(result);

  const nameError = errors.name && text.name.errors[errors.name];
  const emailError = errors.email && emailText.errors[errors.email];
  const passwordError =
    errors.password && text.password.errors[errors.password];
  const termsError = errors.terms && text.terms.errors[errors.terms];
  const firstError = nameError ?? emailError ?? passwordError ?? termsError;

  return (
    <>
      <form
        ref={form}
        action={send}
        // The browser's own messages are in its language, not the page's
        noValidate
        className="flex flex-col gap-4"
      >
        <input type="hidden" name="lang" value={lang} />
        <Field
          name="name"
          label={text.name.label}
          error={nameError}
          isFirstError={!!nameError}
        >
          {(control) => (
            <Input {...control} autoComplete="name" defaultValue={name} />
          )}
        </Field>
        <Field
          name="email"
          label={emailText.label}
          error={emailError}
          isFirstError={firstError === emailError && !!emailError}
        >
          {(control) => (
            <Input
              {...control}
              type="email"
              // Password managers save it as the account's name
              autoComplete="username"
              defaultValue={email}
            />
          )}
        </Field>
        <Field
          name="password"
          label={text.password.label}
          hint={text.password.hint}
          error={passwordError}
          isFirstError={firstError === passwordError && !!passwordError}
        >
          {(control) => (
            <PasswordInput
              {...control}
              autoComplete="new-password"
              placeholder=""
              showLabel={text.password.show}
              hideLabel={text.password.hide}
            />
          )}
        </Field>
        <div className="flex items-start gap-2">
          <Checkbox
            // React empties the form once it's sent, back to how each field
            // started. A new Checkbox starts from what was ticked.
            key={String(hasAgreed)}
            id="terms"
            name="terms"
            className="mt-1"
            required
            defaultChecked={hasAgreed}
            aria-invalid={!!termsError}
            aria-describedby={termsError && "terms-error"}
            // oxlint-disable-next-line jsx-a11y/no-autofocus -- Only after an error
            autoFocus={firstError === termsError && !!termsError}
          />
          <div className="flex flex-col gap-1">
            <Label htmlFor="terms">{text.terms.label}</Label>
            {/* Beside the label and not in it, where following it would tick
                the box. In a new tab, or what was typed would be lost. */}
            <Link
              asChild
              newTab
              underline="always"
              className="text-body-sm w-fit"
            >
              <NextLink href={`/${lang}/terms`}>{text.terms.link}</NextLink>
            </Link>
            <FieldError id="terms-error">{termsError}</FieldError>
          </div>
        </div>
        <SubmitButton>{text.action}</SubmitButton>
        <Announcement>{!isSending && isAnnounced && firstError}</Announcement>
      </form>
      <p className="text-body-sm text-center">
        {text.hasAccount}{" "}
        <Link asChild primary underline="always">
          <NextLink href={`/${lang}/login`}>{text.signIn}</NextLink>
        </Link>
      </p>
    </>
  );
}

const slots = [0, 1, 2, 3, 4, 5];

function CodeScreen({ lang, text, result, send, isSending }: ScreenProps) {
  const { errors } = result;
  const { form, isAnnounced } = useFirstError(result);
  const error = errors.code && text.code.errors[errors.code];

  return (
    <>
      {/* Remove this once a code is sent */}
      <Callout variant="warning">
        <CalloutTitle>{text.code.notice.title}</CalloutTitle>
        <CalloutContent>{text.code.notice.text}</CalloutContent>
      </Callout>
      <form
        ref={form}
        action={send}
        noValidate
        className="flex flex-col items-center gap-4"
      >
        <input type="hidden" name="lang" value={lang} />
        <Label htmlFor="code">{text.code.label}</Label>
        <InputOTP
          id="code"
          name="code"
          maxLength={slots.length}
          autoComplete="one-time-code"
          // Lets the boxes narrow to fit a phone
          containerClassName="max-w-full"
          required
          invalid={!!error}
          aria-describedby={error && "code-error"}
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- Only after an error
          autoFocus={!!error}
        >
          {slots.map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTP>
        <FieldError id="code-error">{error}</FieldError>
        {/* First of the two, so that Enter in the code sends it */}
        <SubmitButton step="code">{text.code.action}</SubmitButton>
        <Button
          type="submit"
          name="step"
          value="change-email"
          variant="default-ghost"
          size="medium"
        >
          {text.code.changeEmail}
        </Button>
        <Announcement>{!isSending && isAnnounced && error}</Announcement>
      </form>
    </>
  );
}

function SubmitButton({
  step,
  children,
}: {
  step?: string;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      name={step && "step"}
      value={step}
      variant="primary-fill"
      size="medium"
      className="mt-4 w-full justify-center"
    >
      {children}
    </Button>
  );
}

/**
 * Says an error that focus is on already. Always there, as an alert that
 * arrives with its text may go unheard.
 */
function Announcement({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="sr-only">
      {children}
    </p>
  );
}
