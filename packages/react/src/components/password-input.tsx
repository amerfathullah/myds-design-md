"use client";

import {
  ComponentProps,
  forwardRef,
  ForwardRefExoticComponent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { EyeHideIcon } from "../icons/eye-hide";
import { EyeShowIcon } from "../icons/eye-show";
import { WarningCircleIcon } from "../icons/warning-circle";
import { clx } from "../utils";
import { useBothRefs } from "../utils/set-ref";
import { Input, InputIcon } from "./input";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

interface PasswordInputProps extends Omit<
  ComponentProps<typeof Input>,
  "append" | "children" | "type"
> {
  /**
   * The button's accessible name and tooltip while the password is hidden
   * @default "Show password"
   */
  showLabel?: string;
  /**
   * The button's accessible name and tooltip while the password shows
   * @default "Hide password"
   */
  hideLabel?: string;
}

/**
 * An Input for a password, with a button that shows what was typed. Set
 * `autoComplete` to `"current-password"` or `"new-password"`, so that a
 * password manager can fill it in.
 */
const PasswordInput: ForwardRefExoticComponent<PasswordInputProps> = forwardRef(
  (
    {
      showLabel = "Show password",
      hideLabel = "Hide password",
      placeholder = "Enter password",
      size = "small",
      disabled,
      ...props
    },
    ref,
  ) => {
    const [shown, setShown] = useState(false);
    const input = useRef<HTMLInputElement | null>(null);
    const inputRef = useBothRefs(
      ref,
      useCallback((node: HTMLInputElement | null) => {
        input.current = node;
      }, []),
    );

    // Hidden again as its form is submitted, so that the browser takes it for
    // a password, and doesn't offer it later as text to fill in
    useEffect(() => {
      const form = input.current?.form;
      if (!form || !shown) return;
      const hide = () => setShown(false);
      form.addEventListener("submit", hide);
      return () => form.removeEventListener("submit", hide);
    }, [shown]);

    const label = shown ? hideLabel : showLabel;
    const Icon = shown ? EyeHideIcon : EyeShowIcon;
    return (
      <Input
        ref={inputRef}
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        size={size}
        disabled={disabled}
        {...props}
        // An empty placeholder never shows, and `:placeholder-shown` is what
        // tells that the field is empty
        placeholder={placeholder || " "}
        type={shown ? "text" : "password"}
      >
        <InputIcon position="right">
          <WarningCircleIcon
            aria-hidden="true"
            className="text-txt-danger pointer-events-none hidden in-[div:has(>input[aria-invalid=true]:placeholder-shown)]:block"
          />
        </InputIcon>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={label}
              disabled={disabled}
              onClick={() => setShown(!shown)}
              className={clx(
                // The field's full height, and wide enough for a thumb
                "text-txt-black-500 enabled:hover:text-txt-black-700 absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md",
                "focus-visible:ring-fr-primary focus-visible:ring-3 focus-visible:outline-hidden focus-visible:ring-inset",
                "disabled:text-txt-black-disabled disabled:cursor-not-allowed",
                // An empty field in error has nothing to show, so the warning
                // takes the button's place until something is typed, as the
                // guideline draws it
                "in-[div:has(>input[aria-invalid=true]:placeholder-shown)]:hidden",
              )}
            >
              <Icon
                aria-hidden="true"
                className={clx(
                  size === "small" && "size-4.5",
                  size === "medium" && "size-5",
                  size === "large" && "size-6",
                )}
              />
            </button>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      </Input>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
