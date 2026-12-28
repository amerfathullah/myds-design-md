import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { clx } from "../utils";
import { cva, VariantProps } from "class-variance-authority";
import { FunctionComponent, ReactNode, useEffect } from "react";
import { CheckCircleIcon } from "../icons/check-circle";
import { InfoIcon } from "../icons/info";
import { WarningCircleIcon } from "../icons/warning-circle";
import { WarningIcon } from "../icons/warning";
import { CrossIcon } from "../icons/cross";
import { useCallbackRef } from "../hooks";
import { useToastList } from "../hooks/use-toast";
import { sharedContext } from "../utils/registry";

/*========================================================================================================================*/

export type ToastEvent = {
  variant:
    "success" | "message" | "info" | "warning" | "error" | null | undefined;
  title: ReactNode;
  description?: ReactNode;
  /**
   * How urgently screen readers announce the toast: `"foreground"`
   * interrupts what they're reading, and `"background"` waits for a pause.
   * It isn't the design guideline's Type, which is `variant`.
   *
   * An `error` toast defaults to `"foreground"`, and every other Variant to
   * `"background"`. It wins over a `type` passed to AutoToast.
   */
  type?: "foreground" | "background" | undefined;
  /**
   * Time (ms) before the toast closes. `Infinity` keeps it open until it's
   * closed, with no countdown bar, for an error that shows nowhere else. 0 is
   * the same as leaving it out.
   *
   * It wins over a `duration` passed to AutoToast. Without either, every
   * toast closes after 5000ms, an `error` too.
   */
  duration?: number | undefined;
};

/*========================================================================================================================*/

// What ToastProvider gives its toasts: its `duration`, and whether Radix has
// paused their close timers, which it does for all of them together. It's
// kept here, not in each toast, because a toast that arrives during a pause
// isn't told of it, and a pause can outlast the toast it began with.
const ToastProviderContext = sharedContext<{
  duration: number | undefined;
  paused: boolean;
  setPaused: (paused: boolean) => void;
} | null>("ToastProviderContext", null);

/**
 * Holds the toasts and their `ToastViewport`. Its `duration` applies to each
 * `ToastRoot` without one of its own (default 5000ms).
 */
const ToastProvider: FunctionComponent<ToastPrimitives.ToastProviderProps> = ({
  children,
  ...props
}) => {
  const { duration } = props;
  const [paused, setPaused] = React.useState(false);
  const value = React.useMemo(
    () => ({ duration, paused, setPaused }),
    [duration, paused],
  );

  return (
    <ToastProviderContext.Provider value={value}>
      <ToastPrimitives.Provider {...props}>{children}</ToastPrimitives.Provider>
    </ToastProviderContext.Provider>
  );
};
ToastProvider.displayName = "ToastProvider";

const ToastContext = sharedContext<{
  variant: ToastEvent["variant"];
  // Whether the toast's close timer is paused, by the pointer or anything
  // else. The name can't change within a major (`registry.ts`).
  isHover: boolean;
  duration: number;
}>("ToastContext", {
  variant: "message",
  isHover: false,
  duration: 5000,
});

/*========================================================================================================================*/

type ToastViewportProps = React.ComponentPropsWithoutRef<
  typeof ToastPrimitives.Viewport
>;

// Fixed to the window's bottom-right corner. Below `lg:` it sits above a shown
// CookieBanner, which publishes how much of the window's bottom it covers as
// `--cookie-banner-cover`; from `lg:` up the two are in opposite corners. One
// `bottom-*` class reads the offset, so an author's replaces it at every width.
const toast_viewport_cva = cva([
  "[--toast-viewport-bottom:var(--cookie-banner-cover,0px)] lg:[--toast-viewport-bottom:0px]",
  "fixed flex max-h-[calc(100dvh-var(--toast-viewport-bottom))] w-full overflow-hidden flex-col-reverse gap-1",
  "p-4.5 md:p-6 bottom-[var(--toast-viewport-bottom)] right-0 sm:top-auto sm:flex-col",
  // From `md:` up, the toasts are as wide as the widest needs, from 300px to
  // 600px, inside the viewport's 24px padding
  "md:w-fit md:min-w-[348px] md:max-w-[648px]",
  // Above every other layer, an open dialog too (ADR-0021). Under its overlay,
  // a press on a toast closed the dialog (#571).
  "z-[1100]",
  // When the toasts don't all fit, the oldest are cut off and the newest, the
  // last, stays whole
  "justify-end *:shrink-0",
  // F8 focuses the viewport. It sits in the window's corner, so its ring is
  // inset, inside the padding that keeps it clear of the toasts.
  "focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-fr-primary",
]);

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  ToastViewportProps
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={clx(toast_viewport_cva({ className }))}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

/*========================================================================================================================*/

interface ToastRootProps
  extends
    React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root>,
    VariantProps<typeof toast_cva> {
  variant: "message" | "success" | "info" | "warning" | "error";
  /**
   * How urgently screen readers announce the toast: `"foreground"`
   * interrupts what they're reading, and `"background"` waits for a pause.
   * It isn't the design guideline's Type, which is `variant`.
   *
   * An `error` toast defaults to `"foreground"`, and every other Variant to
   * `"background"`, unlike Radix, whose default is `"foreground"` for every
   * toast. A `type` of `undefined` gets the Variant's default.
   */
  type?: "foreground" | "background" | undefined;
}

const toast_cva = cva([
  "group pointer-events-auto relative bg-bg-dialog-active z-[99] p-3 flex w-full items-start gap-2",
  "focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-fr-primary",
  "overflow-hidden rounded-md border shadow-card border-bg-washed-active transition-all data-[swipe=cancel]:translate-x-0 ",
  "data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)]",
  "data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out",
  "duration-400 ease-easeoutback data-[state=open]:slide-in-from-bottom-full data-[state=closed]:fade-out-80",
  // It leaves downwards, or, swiped away, on to the right
  "not-data-[swipe=end]:data-[state=closed]:slide-out-to-bottom-full data-[swipe=end]:slide-out-to-right-full",
]);

const ToastRoot = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  ToastRootProps
>(
  (
    {
      className,
      variant = "message",
      duration: ownDuration,
      type = variant === "error" ? "foreground" : "background",
      onPause,
      onResume,
      ...props
    },
    ref,
  ) => {
    // The toast's own state is for one in a provider that isn't this file's:
    // Radix's, or an older copy of the library's
    const provider = React.useContext(ToastProviderContext);
    const [ownPaused, setOwnPaused] = React.useState(false);
    const isHover = provider?.paused ?? ownPaused;
    const setPaused = provider?.setPaused ?? setOwnPaused;
    // Radix takes a `duration` of 0 as none
    const duration = ownDuration || provider?.duration || 5000;

    return (
      <ToastContext.Provider value={{ variant, isHover, duration }}>
        <ToastPrimitives.Root
          ref={ref}
          className={toast_cva({ className })}
          onPause={() => {
            setPaused(true);
            onPause?.();
          }}
          onResume={() => {
            setPaused(false);
            onResume?.();
          }}
          duration={duration}
          type={type}
          {...props}
        />
      </ToastContext.Provider>
    );
  },
);
ToastRoot.displayName = ToastPrimitives.Root.displayName;

/*========================================================================================================================*/

// interface ToastActionProps
//   extends React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action> {}

// const toast_action_cva = cva([
//   "hover:bg-secondary focus:ring-ring group-[.destructive]:border-muted/40",
//   "group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive",
//   "group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive",
//   "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3",
//   "text-body-sm font-medium transition-colors focus:outline-none focus:ring-1",
//   "disabled:pointer-events-none disabled:opacity-50",
// ]);

// const ToastAction = React.forwardRef<
//   React.ElementRef<typeof ToastPrimitives.Action>,
//   ToastActionProps
// >(({ className, ...props }, ref) => (
//   <ToastPrimitives.Action
//     ref={ref}
//     className={clx(toast_action_cva({ className }))}
//     {...props}
//   />
// ));
// ToastAction.displayName = ToastPrimitives.Action.displayName;
// type ToastActionElement = React.ReactElement<typeof ToastAction>;

/*========================================================================================================================*/

const toast_close_cva = cva([
  "text-txt-black-500 hover:text-txt-black-700 absolute right-1 top-1 rounded-md p-1",
  "focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-fr-primary",
]);
/**
 * The toast's icon-only close button. Screen readers announce it as "Close";
 * pass an `aria-label` to name it in your site's language.
 */
const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={clx(toast_close_cva({ className }))}
    toast-close=""
    aria-label="Close"
    {...props}
  >
    <CrossIcon aria-hidden="true" className="size-5 shrink-0" />
  </ToastPrimitives.Close>
));
ToastClose.displayName = ToastPrimitives.Close.displayName;

/*========================================================================================================================*/

const toast_title_cva = cva(["text-body-sm font-semibold"], {
  variants: {
    variant: {
      success: "text-txt-success",
      message: "text-txt-black-700",
      info: "text-txt-primary",
      warning: "text-txt-warning",
      error: "text-txt-danger",
    },
  },
});

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => {
  const { variant } = React.useContext(ToastContext);
  return (
    <ToastPrimitives.Title
      ref={ref}
      className={clx(toast_title_cva({ variant, className }))}
      {...props}
    />
  );
});
ToastTitle.displayName = ToastPrimitives.Title.displayName;

/*========================================================================================================================*/

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => {
  return (
    <>
      {/* Radix announces the toast's pieces of text with nothing between
          them. This space keeps the title's last word apart from the
          description's first. It doesn't show, as it's between two blocks. */}{" "}
      <ToastPrimitives.Description
        ref={ref}
        className={clx("text-txt-black-700 text-body-sm", className)}
        {...props}
      />
    </>
  );
});
ToastDescription.displayName = ToastPrimitives.Description.displayName;

/*========================================================================================================================*/

const toast_icon_cva = cva("size-5 shrink-0", {
  variants: {
    variant: {
      success: "text-txt-success",
      info: "text-txt-primary",
      warning: "text-txt-warning",
      error: "text-txt-danger",
      message: "text-txt-black-700",
    },
  },
});

// The props of ToastIcon and ToastProgress: a `<div>`'s, without
// `children`, as each draws its own content
type ToastPartProps = Omit<React.ComponentPropsWithoutRef<"div">, "children">;

/**
 * The toast's 20px status icon, in the variant's colour: a tick for
 * `success`, an "i" for `info`, an exclamation mark in a circle for `warning`
 * and in a triangle for `error`. It draws no icon for `message`.
 *
 * Render it inside a `ToastRoot`, which gives it its variant. Outside one it
 * renders nothing.
 *
 * It is hidden from assistive technology (`aria-hidden="true"`), because the
 * toast's title carries its meaning. A `className` goes on its wrapper, which
 * its ref gets.
 */
const ToastIcon = React.forwardRef<HTMLDivElement, ToastPartProps>(
  ({ className, ...props }, ref) => {
    const { variant } = React.useContext(ToastContext);

    if (!variant || variant === "message") return null;

    const iconClassName = toast_icon_cva({ variant });
    return (
      <div
        aria-hidden="true"
        {...props}
        ref={ref}
        // No `class` attribute without a `className`, as AutoToast's icon
        // wrapper always had
        className={clx(className) || undefined}
      >
        {
          {
            success: <CheckCircleIcon className={iconClassName} />,
            info: <InfoIcon className={iconClassName} />,
            warning: <WarningCircleIcon className={iconClassName} />,
            error: <WarningIcon className={iconClassName} />,
          }[variant]
        }
      </div>
    );
  },
);
ToastIcon.displayName = "ToastIcon";

/*========================================================================================================================*/

const toast_progress_cva = cva("w-full h-1", {
  variants: {
    variant: {
      success: "bg-txt-success",
      info: "bg-txt-primary",
      warning: "bg-txt-warning",
      error: "bg-txt-danger",
      message: "bg-bg-washed",
    },
  },
});

/**
 * The toast's 4px countdown bar, along its bottom edge. It is filled in the
 * variant's colour, or `bg-washed` for `message`, and shrinks to nothing over
 * the toast's `duration`, then stays empty. It pauses when the toast's timer
 * does: while the pointer or the focus is on any of the toasts, and while the
 * window isn't focused. A toast with `duration={Infinity}` never closes, so
 * it has no bar.
 *
 * Render it inside a `ToastRoot`, which gives it its variant and its duration
 * (default 5000ms). Outside one it draws the `message` bar over 5000ms.
 *
 * It is hidden from assistive technology (`aria-hidden="true"`), because the
 * toast's title carries its meaning. A `className` adds to the classes that
 * place and animate the bar, and a conflicting utility, such as `bottom-1`,
 * replaces only the one it conflicts with. A `style` adds to the bar's
 * `animationDuration`, which it can also set.
 */
const ToastProgress = React.forwardRef<HTMLDivElement, ToastPartProps>(
  ({ className, style, ...props }, ref) => {
    const { variant, duration, isHover } = React.useContext(ToastContext);

    if (duration === Infinity) return null;

    return (
      <div
        aria-hidden="true"
        {...props}
        ref={ref}
        className={clx(
          "animate-expire fill-mode-forwards absolute bottom-0 left-0 w-full",
          isHover && "paused",
          className,
        )}
        style={{ animationDuration: `${duration}ms`, ...style }}
      >
        <div className={toast_progress_cva({ variant })} />
      </div>
    );
  },
);
ToastProgress.displayName = "ToastProgress";

/*========================================================================================================================*/

interface AutoToastProps extends React.ComponentPropsWithoutRef<
  typeof ToastPrimitives.Root
> {
  /**
   * Accessible name of each toast's close button. Screen readers announce
   * it; it isn't shown. Set it in your site's language.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Accessible name of the region that holds the toasts. Screen readers
   * announce it; it isn't shown. `{hotkey}` is replaced with the key that
   * focuses the region, F8. Set it in your site's language.
   * @default "Notifications ({hotkey})"
   */
  viewportLabel?: string;
  /**
   * What screen readers announce before each toast's text, as in
   * "Notification Saved". It isn't shown. Set it in your site's language.
   * Don't pass an empty one: Radix logs an error if it's empty or only
   * whitespace.
   * @default "Notification"
   */
  announceLabel?: string;
  /**
   * How urgently screen readers announce each toast: `"foreground"`
   * interrupts what they're reading, and `"background"` waits for a pause.
   * It isn't the design guideline's Type, which is `variant`.
   *
   * It sets every toast's `type`, but a toast's own `type`, passed to
   * `toast()`, wins. Without either, an `error` toast defaults to
   * `"foreground"`, and every other Variant to `"background"`.
   */
  type?: "foreground" | "background" | undefined;
  /**
   * Time (ms) before each toast closes. A toast's own `duration`, passed to
   * `toast()`, wins.
   * @default 5000
   */
  duration?: number | undefined;
  /**
   * The id of the list that holds the toasts, which is there before the first
   * toast. No toast gets it, so it stays unique.
   */
  id?: string | undefined;
}

// Renders nothing. Calls `onUnmount` when the toast it's in leaves the page,
// after any exit animation.
const ToastUnmount = ({ onUnmount }: { onUnmount: () => void }) => {
  const handleUnmount = useCallbackRef(onUnmount);
  useEffect(() => () => handleUnmount(), [handleUnmount]);
  return null;
};

const AutoToast: FunctionComponent<AutoToastProps> = ({
  closeLabel = "Close",
  viewportLabel = "Notifications ({hotkey})",
  announceLabel = "Notification",
  type,
  duration,
  id,
  onOpenChange,
  ...props
}) => {
  const { entries, remove, subscribe, unsubscribe } = useToastList();
  // The keys of the toasts that have closed, by their duration or by the
  // reader. Each is removed once Radix unmounts it: any sooner would cut off
  // its exit animation. A toast can unmount without having closed, as
  // StrictMode does once to each, and then it stays.
  const closed = React.useRef(new Set<number>());

  useEffect(() => {
    subscribe();
    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <ToastProvider label={announceLabel}>
      {entries.map(({ key, toast }) => (
        <ToastRoot
          key={key}
          variant={toast.variant || "message"}
          // AutoToast's other props apply to every toast, over what it sets
          // for each. A toast's own value wins for two: `type`, how urgently
          // it's announced, and `duration`, how long it stays. With neither,
          // ToastRoot picks `type` by Variant (ADR-0014), and closes a toast
          // of any Variant after 5000ms (ADR-0020). 0 is no `duration`.
          type={toast.type ?? type}
          duration={toast.duration || duration}
          {...props}
          onOpenChange={(open) => {
            if (open) closed.current.delete(key);
            else closed.current.add(key);
            onOpenChange?.(open);
          }}
        >
          <ToastUnmount
            onUnmount={() => {
              if (closed.current.delete(key)) remove(key);
            }}
          />
          <ToastIcon />
          <div className="space-y-1">
            <ToastTitle>{toast.title}</ToastTitle>
            {toast.description && (
              <ToastDescription>{toast.description}</ToastDescription>
            )}
          </div>
          <ToastClose aria-label={closeLabel} />
          <ToastProgress />
        </ToastRoot>
      ))}

      <ToastViewport id={id} label={viewportLabel} />
    </ToastProvider>
  );
};

export {
  ToastProvider,
  ToastViewport,
  ToastRoot,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastIcon,
  ToastProgress,
  AutoToast,
};
