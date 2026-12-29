"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import {
  Children,
  ComponentProps,
  CSSProperties,
  forwardRef,
  ForwardRefExoticComponent,
  Fragment,
  isValidElement,
  ReactNode,
  Ref,
  useContext,
  useId,
  useMemo,
} from "react";
import { CheckIcon } from "../icons/check";
import { WarningIcon } from "../icons/warning";
import { clx } from "../utils";
import { sharedContext } from "../utils/registry";
import { useRemovedFocus } from "../utils/removed-focus";

interface MultistepContextValue {
  /** This step's number, from 1 */
  step: number;
  count: number;
  /** The current step's number */
  current: number;
  progressLabel: string;
  completedLabel: string;
  invalidLabel: string;
}

/** What Multistep tells each of its steps */
const MultistepContext = sharedContext<MultistepContextValue>(
  "MultistepContext",
  {
    step: 1,
    count: 1,
    current: 1,
    progressLabel: "Step 1 of 1",
    completedLabel: "Completed",
    invalidLabel: "Error",
  },
);

// The steps among `children`, those in fragments too, each with a key that
// stays its own as others come and go
const stepsIn = (
  children: ReactNode,
  parentKey = "",
): { key: string; child: ReactNode }[] =>
  Children.toArray(children).flatMap((child, index) => {
    const key = `${parentKey}${isValidElement(child) ? child.key : index}`;
    return isValidElement<{ children?: ReactNode }>(child) &&
      child.type === Fragment
      ? stepsIn(child.props.children, key)
      : [{ key, child }];
  });

type StepState = "completed" | "current" | "upcoming";

/** What the parts in a MultistepItem need of it: its state, whether it's
 * invalid, and the id of its status, which describes the link back to it */
const MultistepItemContext = sharedContext<{
  state: StepState;
  invalid: boolean;
  statusId?: string;
}>("MultistepItemContext", { state: "current", invalid: false });

interface MultistepProps extends ComponentProps<"ol"> {
  /** The number of the step the person is on, from 1 to how many there are */
  current: number;
  /**
   * How far the person is, shown over the current step's title below `md:`
   * @default "Step 2 of 4", for the second step of four
   */
  progressLabel?: string;
  /**
   * What a screen reader says of each completed step
   * @default "Completed"
   */
  completedLabel?: string;
  /**
   * What a screen reader says of each invalid step
   * @default "Error"
   */
  invalidLabel?: string;
}

/** The steps of a form or flow, and how far through them the person is */
const Multistep: ForwardRefExoticComponent<MultistepProps> = forwardRef(
  (
    {
      children,
      className,
      current,
      progressLabel,
      completedLabel = "Completed",
      invalidLabel = "Error",
      ...props
    },
    ref,
  ) => {
    const steps = stepsIn(children);
    const count = steps.length;
    return (
      <ol
        ref={ref}
        className={clx(
          "font-body grid w-full auto-cols-[minmax(0,1fr)] grid-flow-col gap-x-1 md:gap-x-2",
          className,
        )}
        {...props}
      >
        {steps.map(({ key, child }, index) => (
          <MultistepContext.Provider
            key={key}
            value={{
              step: index + 1,
              count,
              current,
              progressLabel: progressLabel ?? `Step ${current} of ${count}`,
              completedLabel,
              invalidLabel,
            }}
          >
            {child}
          </MultistepContext.Provider>
        ))}
      </ol>
    );
  },
);
Multistep.displayName = "Multistep";

const marker_cva = cva(
  "text-body-sm flex shrink-0 items-center justify-center font-medium md:size-8 md:rounded-full md:border-2 [&>svg]:size-4",
  {
    variants: {
      state: {
        // The same fills in both themes, as a checked Checkbox's
        completed: "md:border-primary-600 md:bg-primary-600 text-white",
        current: "border-primary-600 text-txt-primary",
        upcoming: "border-otl-gray-300 text-txt-black-500",
      },
      // Below `md:` the bar stands for a step, and only an invalid one keeps
      // its icon, so that its colour isn't all that tells it
      invalid: { true: "max-md:text-txt-danger", false: "max-md:hidden" },
    },
    compoundVariants: [
      {
        state: "completed",
        invalid: true,
        className: "md:border-danger-600 md:bg-danger-600",
      },
      {
        state: ["current", "upcoming"],
        invalid: true,
        className: "border-danger-600 text-txt-danger",
      },
    ],
  },
);

// Drawn as a border, which forced colours keep
const bar_cva = cva(
  "min-w-0 flex-1 border-t-4 max-md:rounded-full md:border-t-2",
  {
    variants: {
      state: {
        completed: "border-primary-600",
        // From `md:` up it's the way to the next step
        current: "border-primary-600 md:border-otl-gray-200",
        upcoming: "border-otl-gray-200",
      },
      invalid: { true: "" },
      last: { true: "md:hidden" },
    },
    compoundVariants: [
      // An upcoming step's stays unfilled, and its icon says it's invalid
      {
        state: ["completed", "current"],
        invalid: true,
        className: "max-md:border-danger-600",
      },
    ],
  },
);

interface MultistepItemProps extends ComponentProps<"li"> {
  /**
   * Whether something in the step needs correcting
   * @default false
   */
  invalid?: boolean;
}

/** One step: a MultistepTitle, and a MultistepDescription if it needs one */
const MultistepItem: ForwardRefExoticComponent<MultistepItemProps> = forwardRef(
  ({ children, className, invalid = false, ...props }, ref) => {
    const {
      step,
      count,
      current,
      progressLabel,
      completedLabel,
      invalidLabel,
    } = useContext(MultistepContext);
    const id = useId();
    const isCurrent = step === current;
    const state: StepState = isCurrent
      ? "current"
      : step < current
        ? "completed"
        : "upcoming";
    const status = invalid
      ? invalidLabel
      : state === "completed"
        ? completedLabel
        : undefined;
    const statusId = status && `${id}-status`;
    const item = useMemo(
      () => ({ state, invalid, statusId }),
      [state, invalid, statusId],
    );
    return (
      <li
        ref={ref}
        aria-current={isCurrent ? "step" : undefined}
        className={clx(
          "relative flex min-w-0 flex-col max-md:flex-col-reverse md:gap-2",
          className,
        )}
        {...props}
      >
        <div
          aria-hidden="true"
          className="flex h-6 items-center gap-1 md:h-8 md:gap-2"
        >
          <div className={clx(marker_cva({ state, invalid }))}>
            {invalid ? (
              <WarningIcon />
            ) : state === "completed" ? (
              <CheckIcon />
            ) : (
              step
            )}
          </div>
          <div
            className={clx(bar_cva({ state, invalid, last: step === count }))}
          />
        </div>
        <div
          // Below `md:` the current step's text starts where the first step
          // does and is as wide as them all, with the 4px between them
          style={
            isCurrent
              ? ({ "--step": step, "--steps": count } as CSSProperties)
              : undefined
          }
          className={clx(
            "min-w-0 max-md:pb-1 md:pe-2",
            isCurrent &&
              "max-md:ms-[calc((1-var(--step))*(100%+0.25rem))] max-md:w-[calc(var(--steps)*(100%+0.25rem)-0.25rem)]",
          )}
        >
          {isCurrent && (
            <p className="text-body-sm text-txt-black-500 md:hidden">
              {progressLabel}
            </p>
          )}
          <MultistepItemContext.Provider value={item}>
            {children}
          </MultistepItemContext.Provider>
          {status && (
            <span id={statusId} className="sr-only">
              {status}
            </span>
          )}
        </div>
      </li>
    );
  },
);
MultistepItem.displayName = "MultistepItem";

interface MultistepTitleProps extends ComponentProps<"a"> {
  /**
   * Renders its child, such as a router's link or a `<button>`, in place of
   * the `<a>`. Put the step's name in the child, as its children: they're all
   * that shows while the title is plain text.
   */
  asChild?: boolean;
}

const title_cva = cva(
  "text-body-md md:text-body-sm font-medium wrap-break-word",
  {
    variants: {
      state: {
        completed: "text-txt-black-700",
        current: "text-txt-black-900",
        upcoming: "text-txt-black-500",
      },
      invalid: { true: "text-txt-danger" },
    },
  },
);

// The way back to a step before the current one. Once the person has gone back
// it's text again, and focus moves to its place, unless the app has put it
// elsewhere (ADR-0019).
const MultistepBackLink: ForwardRefExoticComponent<MultistepTitleProps> =
  forwardRef(({ asChild, className, onClick, ...props }, ref) => {
    const { state, invalid, statusId } = useContext(MultistepItemContext);
    const willRemove = useRemovedFocus();
    const Comp = asChild ? Slot : "a";
    return (
      <Comp
        ref={ref}
        aria-describedby={statusId}
        className={clx(
          title_cva({ state, invalid }),
          "text-start focus-visible:outline-hidden md:block",
          // Covers the step, for a press on any of it, and shows the ring on it
          "md:after:absolute md:after:-inset-1 md:after:rounded-sm md:in-[li:hover]:underline",
          "md:focus-visible:after:ring-fr-primary md:focus-visible:after:ring-3 md:forced-colors:focus-visible:after:outline-2",
          // Below `md:` it covers the step's bar, with its text out of sight.
          // It can't be `sr-only`, which would clip the bar's press and ring.
          "max-md:absolute max-md:inset-x-0 max-md:bottom-0 max-md:h-6 max-md:overflow-hidden max-md:rounded-xs max-md:indent-[100%] max-md:whitespace-nowrap",
          "max-md:focus-visible:ring-fr-primary max-md:focus-visible:ring-3 max-md:forced-colors:focus-visible:outline-2",
          className,
        )}
        {...props}
        onClick={(event) => {
          willRemove(event.currentTarget, event.currentTarget);
          onClick?.(event);
        }}
      />
    );
  });
MultistepBackLink.displayName = "MultistepBackLink";

// What a title takes only while it's a link
const linkProps = new Set<string>([
  "href",
  "hrefLang",
  "target",
  "rel",
  "download",
  "ping",
  "referrerPolicy",
  "type",
  "onClick",
] satisfies (keyof ComponentProps<"a">)[]);

/**
 * The step's name. With an `href`, or a link or button through `asChild`, it
 * goes back to the step once the person is past it. Until then, and without
 * either, it's plain text.
 */
const MultistepTitle: ForwardRefExoticComponent<MultistepTitleProps> =
  forwardRef(({ asChild, className, ...props }, ref) => {
    const { state, invalid } = useContext(MultistepItemContext);
    if (state === "completed" && (asChild || props.href !== undefined))
      return (
        <MultistepBackLink
          ref={ref}
          asChild={asChild}
          className={className}
          {...props}
        />
      );
    const { children, ...rest } = Object.fromEntries(
      Object.entries(props).filter(([name]) => !linkProps.has(name)),
    ) as ComponentProps<"span">;
    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        className={clx(
          title_cva({ state, invalid }),
          "block",
          state !== "current" && "max-md:sr-only",
          className,
        )}
        {...rest}
      >
        {asChild && isValidElement<{ children?: ReactNode }>(children)
          ? children.props.children
          : children}
      </span>
    );
  });
MultistepTitle.displayName = "MultistepTitle";

/** What the step asks for, or that it's optional */
const MultistepDescription: ForwardRefExoticComponent<ComponentProps<"p">> =
  forwardRef(({ className, ...props }, ref) => {
    const { state } = useContext(MultistepItemContext);
    return (
      <p
        ref={ref}
        className={clx(
          "text-body-sm text-txt-black-500 wrap-break-word",
          state !== "current" && "max-md:sr-only",
          className,
        )}
        {...props}
      />
    );
  });
MultistepDescription.displayName = "MultistepDescription";

export { Multistep, MultistepItem, MultistepTitle, MultistepDescription };
