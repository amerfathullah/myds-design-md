import {
  Checkbox as CheckboxRoot,
  CheckboxIndicator,
} from "@radix-ui/react-checkbox";
import { CheckIcon } from "../icons/check";
import { MinusIcon } from "../icons/minus";
import { clx } from "../utils";
import { cva, type VariantProps } from "class-variance-authority";
import { ComponentProps, forwardRef, ForwardRefExoticComponent } from "react";

const checkbox_cva = cva(
  [
    "focus-visible:outline-hidden flex items-center justify-center",
    // 3:1 or more against the page, as an unchecked box has nothing else to
    // show it; disabled, it's fainter (#520)
    "border border-bg-black-500 hover:border-bg-black-700 shadow-button bg-bg-white",
    "disabled:border-otl-gray-200 disabled:hover:border-otl-gray-300",
    "data-[state=checked]:bg-primary-600 data-[state=checked]:border-none data-[state=checked]:hover:border-primary-700 data-[state=checked]:hover:bg-primary-700",
    "data-[state=indeterminate]:bg-primary-600 data-[state=indeterminate]:border-none data-[state=indeterminate]:hover:border-primary-700 data-[state=indeterminate]:hover:bg-primary-700",
    // Keyboard focus only, so a click or tap shows no ring (#265)
    "focus-visible:ring-[3px] focus-visible:ring-fr-primary",
    // Checked or indeterminate, it's filled, so the ring is 2px, outside a
    // 2px fr-gap band that separates it from the fill
    "data-[state=checked]:focus-visible:ring-2 data-[state=checked]:focus-visible:ring-offset-2 data-[state=checked]:focus-visible:ring-offset-fr-gap",
    "data-[state=indeterminate]:focus-visible:ring-2 data-[state=indeterminate]:focus-visible:ring-offset-2 data-[state=indeterminate]:focus-visible:ring-offset-fr-gap",
    "disabled:opacity-30 disabled:cursor-not-allowed disabled:bg-bg-washed data-[state=checked]:disabled:bg-primary-600",
  ],
  {
    variants: {
      size: {
        small: "size-4 rounded-xs",
        medium: "size-5 rounded-[5px]",
        large: "size-5 rounded-[5px]",
      },
    },
    defaultVariants: {
      size: "small",
    },
  },
);

const checkbox_icon_cva = cva(
  [
    "flex items-center justify-center text-white",
    "[&_.minus-icon]:hidden",
    "[&_.checked-icon]:hidden",
    "[&[data-state=checked]_.checked-icon]:inline-block",
    "[&[data-state=indeterminate]_.minus-icon]:inline-block",
  ],
  {
    variants: {
      size: {
        small: "size-3 stroke-[1.5px]",
        medium: "size-4 stroke-[2px]",
        large: "size-4 stroke-[2px]",
      },
    },
    defaultVariants: {
      size: "small",
    },
  },
);

/**
 * Radix's checkbox props and `size`. Checkbox renders its own indicator, so
 * it takes no `children` or `asChild`. Put its text in a `Label`.
 */
interface CheckboxProps
  extends
    Omit<ComponentProps<typeof CheckboxRoot>, "children" | "asChild">,
    VariantProps<typeof checkbox_cva> {}

const Checkbox: ForwardRefExoticComponent<CheckboxProps> = forwardRef(
  ({ className, size, ...props }, ref) => {
    return (
      <CheckboxRoot
        ref={ref}
        className={clx(checkbox_cva({ size }), className)}
        role="checkbox"
        {...props}
        // After the props, so an untyped `asChild` can't replace the button
        // with the indicator, which an unchecked checkbox doesn't render (#330)
        asChild={false}
      >
        <CheckboxIndicator className={checkbox_icon_cva({ size })}>
          <MinusIcon aria-hidden="true" className="minus-icon" />
          <CheckIcon aria-hidden="true" className="checked-icon" />
        </CheckboxIndicator>
      </CheckboxRoot>
    );
  },
);

Checkbox.displayName = "Checkbox";

export { Checkbox };
