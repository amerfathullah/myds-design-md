import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, VariantProps } from "class-variance-authority";
import React, {
  ComponentProps,
  ForwardRefExoticComponent,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { CrossIcon } from "../icons/cross";
import {
  moveFocusToPlace,
  rememberPlace,
  type RemovedPlace,
} from "../utils/focus";
import { Button, ButtonIcon } from "./button";

// Runs before the browser paints, as a layout effect. On the server it's an
// effect, which never runs there, so React 18 doesn't warn.
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const pill_cva = cva(
  "rounded-sm border font-medium text-txt-black-700 shadow-button inline-flex justify-between items-center",
  {
    variants: {
      size: {
        small: "px-[6px] py-[2px] text-body-xs gap-[2px]",
        medium: "px-[8px] py-[4px] text-body-sm gap-[4px]",
        large: "px-[10px] py-[4px] text-body-md gap-[4px]",
      },
      disabled: {
        false: "border-otl-gray-300 bg-bg-dialog",
        true: "border-otl-gray-200 bg-bg-white-disabled text-txt-black-disabled",
      },
    },
    defaultVariants: {
      size: "medium",
      disabled: false,
    },
  },
);

interface PillProps
  extends ComponentProps<"div">,
    VariantProps<typeof pill_cva> {
  asChild?: boolean;
  disabled?: boolean;
  /**
   * Called when the remove button is pressed. When it removes the pill, now
   * or later, focus moves from the button to the next control. If it moves
   * focus itself, focus stays there.
   */
  onDismiss?: ComponentProps<typeof Button>["onClick"];
  /**
   * Accessible name of the remove button that `onDismiss` adds. Screen
   * readers announce it; it isn't shown. Set it in your site's language.
   * Pills often sit side by side, so say which one it removes, e.g.
   * `Buang ${name}`.
   * @default "Close"
   */
  closeLabel?: string;
}

export const Pill: ForwardRefExoticComponent<PillProps> = React.forwardRef(
  (
    {
      asChild,
      children,
      disabled,
      size,
      className,
      onDismiss,
      closeLabel = "Close",
      ...props
    },
    ref,
  ) => {
    // The author removes the pill, and its focused button goes with it. So
    // that focus doesn't fall to `<body>`, it moves to the pill's place
    // (ADR-0019). The first cleanup runs while the pill is still on the page,
    // the second once it has gone.
    const pressedRef = useRef<HTMLButtonElement | null>(null);
    const placeRef = useRef<RemovedPlace | null>(null);
    useBeforePaint(
      () => () => {
        const button = pressedRef.current;
        const pill = button?.parentElement;
        placeRef.current =
          pill && button.ownerDocument.activeElement === button
            ? rememberPlace(pill)
            : null;
      },
      [],
    );
    useEffect(
      () => () => {
        if (placeRef.current) moveFocusToPlace(placeRef.current);
      },
      [],
    );
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        className={pill_cva({ size, disabled, className })}
        ref={ref}
        {...props}
      >
        <Slottable>{children}</Slottable>
        {onDismiss && !disabled && (
          <Button
            type="button"
            variant="default-ghost"
            size="small"
            className="p-0"
            aria-label={closeLabel}
            onClick={(event) => {
              pressedRef.current = event.currentTarget;
              onDismiss(event);
            }}
          >
            <ButtonIcon aria-hidden="true">
              <CrossIcon className="text-txt-black-500 size-4" />
            </ButtonIcon>
          </Button>
        )}
      </Comp>
    );
  },
);
Pill.displayName = "Pill";
