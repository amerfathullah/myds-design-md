import { useState, type FocusEvent, type FocusEventHandler } from "react";
import type { ButtonProps } from "../components/button";

/**
 * For a button that a press on it can disable. Native `disabled` drops focus
 * to `<body>`, so while such a button has focus it's `aria-disabled` instead,
 * with `keptDisabledLook`, and does nothing on a press (ADR-0019). Returns
 * whether the button has focus, and the handlers that follow it, which run
 * the ones given first.
 * Internal: the public `utils` entry doesn't re-export this module.
 */
export function useFocused({
  onFocus,
  onBlur,
}: {
  onFocus?: FocusEventHandler<HTMLButtonElement>;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
}) {
  const [focused, setFocused] = useState(false);
  // A window that loses focus sends its focused element a `blur` too, but
  // the element stays the document's active one
  const follow = ({ currentTarget }: FocusEvent<HTMLButtonElement>) =>
    setFocused(currentTarget.ownerDocument.activeElement === currentTarget);
  return {
    focused,
    handlers: {
      onFocus: (event: FocusEvent<HTMLButtonElement>) => {
        onFocus?.(event);
        follow(event);
      },
      onBlur: (event: FocusEvent<HTMLButtonElement>) => {
        onBlur?.(event);
        follow(event);
      },
    },
  };
}

/**
 * The look of a natively disabled MYDS Button, for one that is
 * `aria-disabled` instead so that it keeps focus (ADR-0019). It repeats each
 * variant's `disabled:` classes in button.tsx: keep the two the same.
 * Forced colours paint only `:disabled` in GrayText, so it sets that too.
 */
const base =
  "aria-disabled:cursor-not-allowed forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:text-[color:GrayText]";
const black =
  "aria-disabled:bg-bg-white-disabled aria-disabled:text-txt-black-disabled aria-disabled:border-transparent";
const danger =
  "aria-disabled:bg-bg-white-disabled aria-disabled:text-txt-danger-disabled aria-disabled:border-transparent";
const primary =
  "aria-disabled:bg-bg-white-disabled aria-disabled:text-txt-primary-disabled aria-disabled:border-transparent";

const looks: Record<NonNullable<ButtonProps["variant"]>, string> = {
  "default-outline": `${base} ${black}`,
  "default-ghost": `${base} ${black}`,
  "danger-fill": `${base} aria-disabled:bg-bg-danger-disabled aria-disabled:text-white-disabled aria-disabled:border-bg-danger-disabled`,
  "danger-outline": `${base} ${danger}`,
  "danger-ghost": `${base} ${danger}`,
  "primary-fill": `${base} aria-disabled:bg-bg-primary-disabled aria-disabled:text-white-disabled aria-disabled:border-bg-primary-disabled`,
  "primary-outline": `${base} ${primary}`,
  "primary-ghost": `${base} ${primary}`,
  unset: base,
};

export const keptDisabledLook = (
  variant: ButtonProps["variant"] = "primary-fill",
) => looks[variant ?? "primary-fill"];
