import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, VariantProps } from "class-variance-authority";
import React, { ComponentProps, ForwardRefExoticComponent } from "react";
import { CrossIcon } from "../icons/cross";
import { useRemovedFocus } from "../utils/removed-focus";
import { Button, ButtonIcon } from "./button";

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
  extends ComponentProps<"div">, VariantProps<typeof pill_cva> {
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
    // The author removes the pill, and its focused button goes with it
    const willRemove = useRemovedFocus();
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
              const button = event.currentTarget;
              if (button.parentElement)
                willRemove(button.parentElement, button);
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
