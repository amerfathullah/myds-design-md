import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  forwardRef,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import { clx } from "../utils";

const track_cva = cva(
  [
    "bg-bg-washed-active w-full overflow-hidden rounded-full",
    // Forced colours paint the track as the page, so an outline shows it
    "forced-colors:outline",
  ],
  {
    variants: {
      size: {
        small: "h-1",
        medium: "h-2",
      },
    },
    defaultVariants: { size: "medium" },
  },
);

// Forced colours keep a fill that is a system colour
const fill_cva = cva("h-full rounded-full forced-colors:bg-[Highlight]", {
  variants: {
    known: {
      true: "motion-easeout-medium transition-[width] motion-reduce:transition-none",
      // Still, the segment stays in the middle: at the left it would look
      // like an amount
      false:
        "animate-progress w-2/5 motion-reduce:translate-x-3/4 motion-reduce:animate-none",
    },
    // Each is 4.48:1 or more on the track. In light, neither
    // `warning-600` nor `success-600` is 3:1.
    variant: {
      primary: "bg-bg-primary-600",
      success: "bg-bg-success-700",
      warning: "bg-bg-warning-700",
      danger: "bg-bg-danger-700",
    },
  },
  defaultVariants: { variant: "primary" },
});

interface ProgressBarProps
  extends
    Omit<
      ComponentProps<"div">,
      "children" | "role" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax"
    >,
    VariantProps<typeof track_cva>,
    Omit<VariantProps<typeof fill_cva>, "known"> {
  /**
   * How much is done, from 0 to `max`. Leave it out, or pass `null`, while
   * that isn't known.
   */
  value?: number | null;
  /**
   * The value when all of it is done
   * @default 100
   */
  max?: number;
}

/**
 * How far along a task is, or, with no `value`, that one is in progress. It
 * has no name of its own: name it with `aria-labelledby` or `aria-label`.
 */
const ProgressBar: ForwardRefExoticComponent<
  ProgressBarProps & RefAttributes<HTMLDivElement>
> = forwardRef(
  ({ value, max = 100, size, variant, className, ...props }, ref) => {
    // A value out of nothing, such as 0 of 0 files, is no amount either
    const known =
      value != null &&
      Number.isFinite(value) &&
      Number.isFinite(max) &&
      max > 0;
    const amount = known ? Math.min(Math.max(value, 0), max) : undefined;
    return (
      <div
        ref={ref}
        className={clx(track_cva({ size }), className)}
        {...props}
        role="progressbar"
        aria-valuenow={amount}
        aria-valuemin={known ? 0 : undefined}
        aria-valuemax={known ? max : undefined}
      >
        <div
          // So the segment doesn't shrink or grow into the first amount
          key={String(known)}
          className={fill_cva({ variant, known })}
          style={
            amount === undefined
              ? undefined
              : { width: `${(amount / max) * 100}%` }
          }
        />
      </div>
    );
  },
);
ProgressBar.displayName = "ProgressBar";

export { ProgressBar };
export type { ProgressBarProps };
