import type { ButtonProps } from "../components/button";

/**
 * The look of a natively disabled MYDS Button, for one that is
 * `aria-disabled` instead so that it keeps focus (ADR-0019). It repeats each
 * variant's `disabled:` classes in button.tsx: keep the two the same.
 * Forced colours paint only `:disabled` in GrayText, so it sets that too.
 * Internal: the public `utils` entry doesn't re-export it.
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
