"use client";

import { Label } from "@amerfathullah/myds-react/label";
import type { ReactNode } from "react";

type FieldProps = {
  /** The name a form sends it under, which is also its `id` */
  name: string;
  label: string;
  /** What to know before filling it in */
  hint?: string;
  /** What's wrong with it, if anything */
  error?: string;
  /** Whether to focus it on a page that arrives with errors */
  isFirstError?: boolean;
  isOptional?: boolean;
  /** Renders the control, with the props that tie it to its label and error */
  children: (control: Control) => ReactNode;
};

type Control = {
  id: string;
  name: string;
  size: "medium";
  required: boolean;
  invalid: boolean;
  autoFocus: boolean;
  "aria-describedby"?: string;
};

/**
 * A labelled field, with its hint and its error under it, tied to it for screen
 * readers.
 */
export function Field({
  name,
  label,
  hint,
  error,
  isFirstError = false,
  isOptional = false,
  children,
}: FieldProps) {
  const hintId = `${name}-hint`;
  const errorId = `${name}-error`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean);
  return (
    <div className="flex flex-col gap-2">
      <Label id={`${name}-label`} htmlFor={name}>
        {label}
      </Label>
      {children({
        id: name,
        name,
        size: "medium",
        required: !isOptional,
        invalid: !!error,
        autoFocus: isFirstError,
        "aria-describedby": describedBy.join(" ") || undefined,
      })}
      {hint && (
        <p id={hintId} className="text-body-sm text-txt-black-500">
          {hint}
        </p>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

/** What's wrong with a field. Without an error, it shows nothing. */
export function FieldError({
  id,
  children,
}: {
  id: string;
  children?: string;
}) {
  if (!children) return null;
  return (
    <p id={id} className="text-body-sm text-txt-danger">
      {children}
    </p>
  );
}
