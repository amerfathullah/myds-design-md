import React, {
  ComponentProps,
  forwardRef,
  ForwardRefExoticComponent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clx } from "../utils";
import { CheckCircleIcon } from "../icons/check-circle";
import { CrossIcon, InfoIcon, WarningCircleIcon, WarningIcon } from "../icons";
import { Button, ButtonIcon } from "./button";
import { Slot } from "@radix-ui/react-slot";
import { composeEventHandlers } from "../utils/compose-event-handlers";
import { sharedContext } from "../utils/registry";
import {
  moveFocusToPlace,
  rememberPlace,
  type RemovedPlace,
} from "../utils/focus";
import { setRef } from "../utils/set-ref";

type CalloutVariant = "success" | "warning" | "info" | "danger";

const calloutVariants = cva(
  [
    "flex justify-between items-center gap-2",
    "p-3 rounded-md w-full",
    "[&:has([role=definition])]:items-start",
  ],
  {
    variants: {
      variant: {
        success: "bg-bg-success-50 text-txt-success",
        warning: "bg-bg-warning-50 text-txt-warning",
        info: "bg-bg-primary-50 text-txt-primary",
        danger: "bg-bg-danger-50 text-txt-danger",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  },
);

// The status icon is decoration, hidden from assistive technology: the
// author's title says the Variant, in the site's language (ADR-0013)
const iconMap: Record<CalloutVariant, ReactNode> = {
  success: <CheckCircleIcon aria-hidden="true" className="size-5 shrink-0" />,
  warning: <WarningCircleIcon aria-hidden="true" className="size-5 shrink-0" />,
  info: <InfoIcon aria-hidden="true" className="size-5 shrink-0" />,
  danger: <WarningIcon aria-hidden="true" className="size-5 shrink-0" />,
};

interface CalloutProps
  extends VariantProps<typeof calloutVariants>,
    ComponentProps<"div"> {
  dismissible?: boolean;
  /**
   * Called when the close button or a CalloutClose dismisses the callout. If
   * it moves focus, the callout leaves focus there.
   */
  onDismiss?: () => void;
  /**
   * Accessible name of the close button that `dismissible` adds. Screen
   * readers announce it; it isn't shown. Set it in your site's language.
   * @default "Close"
   */
  closeLabel?: string;
}

// Moves focus to the place `pending` holds, if it holds one, and empties it
function focusPendingPlace(pending: { current: RemovedPlace | null }) {
  const place = pending.current;
  pending.current = null;
  if (place) moveFocusToPlace(place);
}

const CalloutContext = sharedContext("CalloutContext", {
  show: true,
  handleDismiss: () => {},
});

const Callout: ForwardRefExoticComponent<CalloutProps> = forwardRef(
  (
    {
      className,
      variant = "info",
      children,
      dismissible = false,
      onDismiss,
      closeLabel = "Close",
      ...props
    },
    ref,
  ) => {
    const [show, setShow] = useState<boolean>(true);
    const rootRef = useRef<HTMLDivElement | null>(null);
    // The root goes to the author's ref too. A cleanup it returns runs when
    // the root goes, in place of a call with `null`, as when the ref was
    // passed straight to the root.
    const setRoot = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        const cleanup = setRef(ref, node);
        if (typeof cleanup === "function")
          return () => {
            rootRef.current = null;
            cleanup();
          };
      },
      [ref],
    );
    // Dismissing removes the control that had focus with the callout. So
    // that focus doesn't fall to `<body>`, it moves to the callout's place
    // once the callout is gone (ADR-0019), whatever input dismissed it. An
    // `onDismiss` that moves focus keeps it where it put it.
    const pendingPlaceRef = useRef<RemovedPlace | null>(null);
    const handleDismiss = () => {
      if (onDismiss) onDismiss();
      const root = rootRef.current;
      const active = root?.ownerDocument.activeElement;
      if (root && active && root.contains(active))
        pendingPlaceRef.current = rememberPlace(root);
      setShow(false);
    };
    // A press dismissed the callout, so React runs these effects as soon as
    // it has removed it, before the browser handles anything else. The
    // second covers an `onDismiss` that unmounts the Callout. Not layout
    // effects: React 18 warns about those in server rendering.
    useEffect(() => {
      if (!show) focusPendingPlace(pendingPlaceRef);
    }, [show]);
    useEffect(() => () => focusPendingPlace(pendingPlaceRef), []);
    return (
      <CalloutContext.Provider value={{ show, handleDismiss }}>
        {show && (
          // A note, not a live region (ADR-0010): screen readers read it in
          // reading order. A `role` the author passes, such as "alert",
          // replaces it.
          <div
            ref={setRoot}
            role="note"
            className={calloutVariants({ variant, className })}
            {...props}
          >
            {variant && iconMap[variant]}
            <div className="flex grow items-center justify-between gap-2 [&:has([role=definition])]:block [&:has([role=definition])]:space-y-1">
              {children}
            </div>
            {dismissible && show && (
              <Button
                variant="default-ghost"
                size="small"
                className="text-txt-black-700 ml-2 p-0 hover:bg-transparent"
                iconOnly
                aria-label={closeLabel}
                onClick={handleDismiss}
              >
                {/* The cross is decoration: `closeLabel` names the button */}
                <ButtonIcon aria-hidden="true">
                  <CrossIcon className="h-5 w-5" />
                </ButtonIcon>
              </Button>
            )}
          </div>
        )}
      </CalloutContext.Provider>
    );
  },
);
Callout.displayName = "Callout";

const CalloutTitle: ForwardRefExoticComponent<ComponentProps<"p">> = forwardRef(
  ({ className, children, ...props }, ref) => {
    return (
      <p
        ref={ref}
        role="term"
        className={clx("text-sm font-semibold text-inherit", className)}
        {...props}
      >
        {children}
      </p>
    );
  },
);
CalloutTitle.displayName = "CalloutTitle";

const CalloutContent: ForwardRefExoticComponent<ComponentProps<"p">> =
  forwardRef(({ className, children, ...props }, ref) => {
    return (
      <p
        ref={ref}
        role="definition"
        className={clx(
          "text-txt-black-900 peer text-sm font-normal leading-5",
          className,
        )}
        {...props}
      >
        {children}
      </p>
    );
  });
CalloutContent.displayName = "CalloutContent";

type CalloutActionProps = ComponentProps<"div">;

const CalloutAction: ForwardRefExoticComponent<CalloutActionProps> = forwardRef(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clx(
          "flex gap-1",
          "peer-[&[role=definition]]:pt-2",
          className,
        )}
        {...props}
      />
    );
  },
);
CalloutAction.displayName = "CalloutAction";

const CalloutClose: ForwardRefExoticComponent<ComponentProps<typeof Slot>> =
  forwardRef(({ onClick, ...props }, ref) => {
    const { handleDismiss } = useContext(CalloutContext);

    if (!handleDismiss)
      throw new Error("CalloutClose must be used within a Callout component");
    // Slot runs the child's own `onClick` before this one
    return (
      <Slot
        ref={ref}
        {...props}
        onClick={composeEventHandlers(onClick, () => handleDismiss())}
      />
    );
  });
CalloutClose.displayName = "CalloutClose";

export { Callout, CalloutTitle, CalloutContent, CalloutAction, CalloutClose };
