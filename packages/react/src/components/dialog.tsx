import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Children,
  cloneElement,
  ForwardRefExoticComponent,
  ComponentProps,
  forwardRef,
  Fragment,
  isValidElement,
  ReactElement,
  JSXElementConstructor,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  LegacyRef,
} from "react";
import { CrossIcon } from "../icons/cross";
import { clx } from "../utils";
import { composeEventHandlers } from "../utils/compose-event-handlers";
import { Button } from "./button";
import { cva } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { sharedContext } from "../utils/registry";
import {
  dialogPart,
  followParts,
  stickyPart,
  type FollowedParts,
} from "../utils/dialog-parts";
import { focusTop, focusWithoutScroll } from "../utils/focus";
import { InDialogContext } from "../utils/layer";
import {
  findOpener,
  keepRecord,
  returnFocus,
  takeOpener,
  type Opener,
  type OpenerRecord,
} from "../utils/opener";
import { useBothRefs } from "../utils/set-ref";
import { takeEscape } from "../utils/take-escape";

// Runs before the browser paints, as a layout effect. On the server, where
// DialogBody renders nothing, it never runs, so React 18 doesn't warn.
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface DialogContextProps {
  /**
   * What had focus as Dialog rendered with `open` newly set, until DialogBody
   * records it
   */
  asked?: OpenerRecord;
}

const DialogContext = sharedContext<DialogContextProps>("DialogContext", {});

// Radix's Root, which also finds what set `open`. It does so as it renders,
// before React removes a dialog or popover that closes in the same update:
// Radix renders the dialog's content only after that (#537). A press on a
// DialogTrigger doesn't come through here when `open` isn't set, and
// DialogBody then finds the opener.
const Dialog: typeof DialogPrimitive.Root = (props) => {
  const { open = false, defaultOpen = false } = props;
  const [wasOpen, setWasOpen] = useState(open);
  const [asked, setAsked] = useState<OpenerRecord>(() => ({
    current: open || defaultOpen ? findOpener() : null,
  }));
  if (open !== wasOpen) {
    setWasOpen(open);
    setAsked({ current: open ? findOpener() : null });
  }
  const context = useMemo(() => ({ asked }), [asked]);
  return (
    <DialogContext.Provider value={context}>
      <DialogPrimitive.Root {...props} />
    </DialogContext.Provider>
  );
};
Dialog.displayName = "Dialog";

/*========================================================================================================================*/

const DialogTrigger: ForwardRefExoticComponent<
  ComponentProps<typeof DialogPrimitive.Trigger>
> = forwardRef(({ onClick, ...props }, ref) => {
  return (
    <DialogPrimitive.Trigger
      ref={ref}
      {...props}
      asChild
      // Safari doesn't focus a button you click, so the trigger takes focus
      // as it opens the dialog, and DialogBody returns focus to it. The
      // consumer's `onClick` runs first, and a `preventDefault()` in it stops
      // both.
      onClick={composeEventHandlers(
        onClick,
        (event) => void focusWithoutScroll(event.currentTarget),
      )}
    />
  );
});

/*========================================================================================================================*/

const DialogClose: ForwardRefExoticComponent<
  ComponentProps<typeof DialogPrimitive.Close>
> = forwardRef(({ onClick, ...props }, ref) => {
  const { onDismiss } = useContext(DialogBodyContext);

  return (
    <DialogPrimitive.Close
      ref={ref}
      {...props}
      asChild
      // The consumer's `onClick` runs first. A `preventDefault()` in it, or in
      // the child's own, skips `onDismiss`, as it skips closing in Radix's Close
      onClick={composeEventHandlers(onClick, () => onDismiss?.())}
    />
  );
});

/*========================================================================================================================*/

interface DialogBodyContextProps {
  /**
   * Whether a press outside the dialog closes it. Escape, the close button
   * and every DialogClose close it either way.
   * @default true
   */
  dismissible?: boolean;
  /**
   * Called when the user closes the dialog with Escape, the close button, a
   * DialogClose or a press outside, before `onOpenChange(false)`. Not called
   * when you change `open` yourself.
   */
  onDismiss?: () => void;
}
interface DialogBodyProps
  extends
    ComponentProps<typeof DialogPrimitive.Content>,
    DialogBodyContextProps {
  hideClose?: boolean;
  /**
   * How wide the dialog can get: `default` stops at 512px, and `large`, for a
   * form, at 800px. Either leaves 18px on each side of a narrower screen.
   * @default "default"
   */
  size?: "default" | "large";
  /**
   * Accessible name of the close button DialogBody renders. Screen readers
   * announce it; it isn't shown. Set it in your site's language.
   * @default "Close"
   */
  closeLabel?: string;
}

const DialogBodyContext = sharedContext<DialogBodyContextProps>(
  "DialogBodyContext",
  {
    dismissible: true,
    onDismiss: () => {},
  },
);

// The overlay, which also records the dialog's opener as the dialog opens:
// the one Dialog found, else what has focus as this renders. It comes before
// the content, so an `autoFocus` inside the content can't hide it. An opener
// already recorded stays: StrictMode runs the effect twice, and a dialog can
// open again while it animates closed. A non-modal dialog draws no overlay,
// but this still mounts and records.
const DialogOverlay = forwardRef<
  HTMLDivElement,
  ComponentProps<typeof DialogPrimitive.Overlay> & { opener: OpenerRecord }
>(({ opener, ...props }, ref) => {
  const { asked } = useContext(DialogContext);
  const [found] = useState(findOpener);
  useBeforePaint(() => {
    opener.current ??= asked?.current ?? found;
    if (asked) asked.current = null;
  }, [asked, found, opener]);
  return <DialogPrimitive.Overlay ref={ref} {...props} />;
});
DialogOverlay.displayName = "DialogOverlay";

const DialogBody: ForwardRefExoticComponent<DialogBodyProps> = forwardRef(
  (
    {
      className,
      children,
      hideClose = false,
      size = "default",
      dismissible = true,
      onDismiss,
      closeLabel = "Close",
      onInteractOutside,
      onEscapeKeyDown,
      onOpenAutoFocus,
      onCloseAutoFocus,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    // Since @radix-ui/react-portal 1.3, a portal renders its content at once,
    // so when nested dialogs mount open together the inner one is added to
    // the page first, and the outer one, with the same z-index, covers it.
    // Waiting for DialogBody to mount adds the outer dialog first.
    const [mounted, setMounted] = useState(false);
    useBeforePaint(() => setMounted(true), []);
    const opener = useRef<Opener | null>(null);
    const parts = useRef<FollowedParts | null>(null);
    // The content carries the record for a dialog that opens from it. Its
    // header, footer and close cross are in the page by now, so they stick, if
    // they do, before the browser paints.
    const ownContent = useCallback((content: HTMLDivElement | null) => {
      if (content) keepRecord(content, opener);
      takeEscape(content);
      parts.current?.stop();
      parts.current = content && followParts(content);
    }, []);
    const setContent = useBothRefs(ref, ownContent);
    useBeforePaint(() => parts.current?.update());
    if (!mounted) return null;

    return (
      <DialogPrimitive.Portal>
        <DialogOverlay
          opener={opener}
          // The overlay can't take focus, so a press on it would move focus
          // to `<body>`, also when the dialog stays open (#492). Radix acts
          // on `pointerdown` and `click`, which this leaves alone.
          onMouseDown={(event) => event.preventDefault()}
          className={clx(
            "fixed inset-0 z-[900]",
            "h-full w-full",
            "bg-[#00000080]",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
          )}
        />
        <DialogPrimitive.Content
          ref={setContent}
          className={clx(
            "fixed top-[50%] left-[50%] z-[1000] box-border translate-x-[-50%] translate-y-[-50%]",
            "w-full max-w-[calc(100dvw-36px)] min-w-[300px]",
            // `large` is wider than the smallest screens `sm:` covers
            size === "large"
              ? "sm:max-w-[min(800px,calc(100dvw-36px))]"
              : "sm:max-w-lg",
            "flex flex-col items-start",
            "shadow-card rounded-lg",
            "border-otl-gray-200 border",
            "bg-bg-white",
            // Taller than the screen, it scrolls (#567). The keyboard scrolls
            // a control 4px clear of its top or bottom, room for a focus ring,
            // or of the header or footer stuck there, which followParts
            // measures (#569)
            "max-h-[calc(100dvh-36px)] overflow-y-auto",
            "scroll-pt-[calc(var(--dialog-header-height,0px)+4px)] scroll-pb-[calc(var(--dialog-footer-height,0px)+4px)]",
            // Room for the close cross, with its 16px on both sides, so that
            // a dialog of a line or two doesn't scroll to show it
            !hideClose && "min-h-18",
            // Its own ring, when it takes focus itself. Inset, or the screen's
            // edge could cut it off
            "focus-visible:ring-fr-primary focus-visible:ring-3 focus-visible:outline-hidden focus-visible:ring-inset",
            // The animation adds to the centring translate, so it slides only the 2% between 48% and 50%
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-bottom-[2%]",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:slide-out-to-bottom-[2%]",
            "duration-200",
            className,
          )}
          {...props}
          // The consumer's `onInteractOutside` runs first. Unless it, or Radix,
          // called `preventDefault()`, the dialog then stays open if it isn't
          // dismissible, or calls `onDismiss` as Radix goes on to close it.
          onInteractOutside={composeEventHandlers(onInteractOutside, (event) =>
            dismissible ? onDismiss?.() : event.preventDefault(),
          )}
          // Escape closes the dialog, dismissible or not, as the WAI-ARIA
          // dialog pattern expects. The consumer's `onEscapeKeyDown` runs
          // first. Unless it called `preventDefault()`, `onDismiss` runs as
          // Radix goes on to close it.
          onEscapeKeyDown={composeEventHandlers(onEscapeKeyDown, () =>
            onDismiss?.(),
          )}
          // Radix focuses the first control without scrolling, so a dialog that
          // scrolls would open with focus out of view, or, if it scrolled
          // there, past its title and message. It opens at its top instead
          // (#567). The consumer's `onOpenAutoFocus` runs first.
          onOpenAutoFocus={composeEventHandlers(onOpenAutoFocus, (event) => {
            if (focusTop(event.currentTarget as HTMLElement))
              event.preventDefault();
          })}
          // Past the last control, or back past the first, Radix cancels Tab
          // and moves focus round without scrolling. It does so after this
          // handler, so look once it has (#567).
          onKeyDown={composeEventHandlers(onKeyDown, (event) => {
            if (event.key !== "Tab") return;
            const { currentTarget, nativeEvent } = event;
            queueMicrotask(() => {
              const { activeElement } = document;
              if (
                nativeEvent.defaultPrevented &&
                activeElement !== currentTarget &&
                currentTarget.contains(activeElement)
              )
                activeElement?.scrollIntoView({ block: "nearest" });
            });
          })}
          // Radix would focus the DialogTrigger that mounted last (#371). The
          // consumer's `onCloseAutoFocus` runs first. Focus it moved, or that
          // is already on a control outside a non-modal dialog, stays.
          onCloseAutoFocus={(event) => {
            const recorded = takeOpener(opener);
            onCloseAutoFocus?.(event);
            if (event.defaultPrevented) return;
            const { activeElement, body } = document;
            const moved = activeElement !== null && activeElement !== body;
            if (moved || (recorded && returnFocus(recorded, opener)))
              event.preventDefault();
          }}
        >
          <DialogBodyContext.Provider value={{ dismissible, onDismiss }}>
            {/* What opens from inside the dialog opens above it (#573) */}
            <InDialogContext.Provider value>
              {children}
            </InDialogContext.Provider>
            {!hideClose && (
              <DialogClose
                {...dialogPart("close")}
                className={clx(
                  "absolute top-4 right-4",
                  // With a header that sticks, it stays in its corner. It's
                  // last in the page, so it goes first in the column, and its
                  // margins, which `followParts` sets, take up no height
                  "data-sticks:sticky data-sticks:top-(--dialog-part-inset) data-sticks:right-auto data-sticks:z-51 data-sticks:-order-1 data-sticks:m-(--dialog-close-margin) data-sticks:shrink-0",
                  "data-sticks:scroll-mt-[calc(-1*var(--dialog-header-height,0px)-4px)]",
                  "grid place-content-center",
                  "text-txt-black-900",
                  "disabled:pointer-events-none",
                )}
              >
                <Button variant="default-outline" size={"small"} iconOnly>
                  <CrossIcon
                    aria-hidden="true"
                    className="size-5 stroke-current"
                  />
                  <span className="sr-only">{closeLabel}</span>
                </Button>
              </DialogClose>
            )}
          </DialogBodyContext.Provider>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    );
  },
);

/*========================================================================================================================*/

interface DialogHeaderProps extends ComponentProps<"div"> {
  border?: boolean;
}

// DialogBody marks a header or footer of its own with `data-sticks` while it
// sticks. `stickyPart` has the classes both take then.
const dialog_header_cva = cva(
  [
    "flex w-full flex-col text-left px-6 pt-6",
    "data-sticks:top-(--dialog-part-inset) data-sticks:rounded-t-[inherit]",
    // It covers the top of the ring DialogBody draws inside its edges when it
    // has focus itself, so it draws that part
    "[:focus-visible>&[data-sticks]]:shadow-[inset_3px_3px_var(--color-fr-primary),inset_-3px_3px_var(--color-fr-primary)]",
    // Its controls are in view already, so focus on one doesn't scroll the
    // content: this cancels DialogBody's scroll padding
    "data-sticks:**:scroll-mt-[calc(-1*var(--dialog-header-height,0px)-4px)]",
  ],
  {
    variants: {
      border: {
        true: "border-otl-gray-200 border-b pb-4.5 mb-6",
        // While content passes under it, a line that takes no room
        false:
          "pb-2 data-covers:after:border-otl-gray-200 data-covers:after:absolute data-covers:after:inset-x-0 data-covers:after:top-full data-covers:after:border-b",
      },
    },
    defaultVariants: {
      border: false,
    },
  },
);

const DialogHeader: ForwardRefExoticComponent<DialogHeaderProps> = forwardRef(
  ({ className, border, ...props }, ref) => {
    const { mark, classes } = stickyPart("header", className);
    return (
      <div
        ref={ref}
        {...mark}
        className={clx(dialog_header_cva({ border }), classes, className)}
        {...props}
      />
    );
  },
);
/*========================================================================================================================*/

type DialogContentProps = ComponentProps<"div">;

const DialogContent: ForwardRefExoticComponent<DialogContentProps> = forwardRef(
  ({ className, ...props }, ref) => {
    return (
      <div ref={ref} className={clx("w-full px-6", className)} {...props} />
    );
  },
);

/*========================================================================================================================*/

interface DialogFooterProps extends ComponentProps<"div"> {
  border?: boolean;
  align?: "start" | "full" | "end";
  action?: ReactNode;
}

const dialog_footer_cva = cva(
  [
    "flex w-full justify-between items-end p-6 gap-3",
    "data-sticks:bottom-(--dialog-part-inset) data-sticks:rounded-b-[inherit]",
    "[:focus-visible>&[data-sticks]]:shadow-[inset_3px_-3px_var(--color-fr-primary),inset_-3px_-3px_var(--color-fr-primary)]",
    "data-sticks:**:scroll-mb-[calc(-1*var(--dialog-footer-height,0px)-4px)]",
    "[&>*]:w-full sm:[&>*]:w-auto",
    "[&>button]:place-content-center",
  ],
  {
    variants: {
      align: {
        start: "sm:flex-row flex-col",
        full: "sm:flex-row flex-col",
        end: "sm:flex-row flex-col",
      },
      border: {
        true: "border-otl-gray-200 border-t",
        // While content passes under it, a line that takes no room
        false:
          "data-covers:after:border-otl-gray-200 data-covers:after:absolute data-covers:after:inset-x-0 data-covers:after:bottom-full data-covers:after:border-t",
      },
    },
    defaultVariants: {
      align: "end",
      border: false,
    },
  },
);
const dialog_action_cva = cva(
  [
    "flex gap-3 grow",
    "[&>*]:w-full sm:[&>*]:w-auto",
    "[&>*]:place-content-center",
  ],
  {
    variants: {
      align: {
        start: "justify-start sm:flex-row flex-col",
        full: "justify-center grow [&>*]:flex-1 [&>*]:place-content-center sm:flex-row flex-col",
        end: "justify-end sm:flex-row flex-col",
      },
    },
    defaultVariants: {
      align: "end",
    },
  },
);

// A node's items as the DOM gets them: arrays flattened, Fragments opened, and
// `null`, `undefined` and booleans dropped. Each element keeps a key unique to
// its place, so reversing the items moves them instead of remounting them
const flatten = (node: ReactNode, prefix = ""): ReactNode[] =>
  Children.toArray(node).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [child];
    const key = `${prefix}${child.key ?? ""}`;
    return child.type === Fragment
      ? flatten(child.props.children, key)
      : [prefix ? cloneElement(child, { key }) : child];
  });

// Reverses items, but keeps each run of text, such as JSX `Step {n} of 3`
// (three children), in its order: the browser draws the run as one box
const isText = (node: ReactNode) =>
  typeof node === "string" || typeof node === "number";
const reverseKeepingText = (items: ReactNode[]): ReactNode[] => {
  const runs: ReactNode[][] = [];
  for (const item of items) {
    const last = runs[runs.length - 1];
    if (last && isText(item) && isText(last[0])) last.push(item);
    else runs.push([item]);
  }
  return runs.reverse().flat();
};

const DialogFooter: ForwardRefExoticComponent<DialogFooterProps> = forwardRef(
  ({ action, border, className, align = "end", children, ...props }, ref) => {
    // `start` draws its children last to first, and `action` after them, as
    // the guideline's Left alignment does. It renders them in that order,
    // not with a `-reverse` direction, so Tab, screen readers and focus at
    // open follow the screen (#302). Every `align` renders the same keyed
    // items, so changing `align` moves them, keeping focus and state
    const start = align === "start";
    const items = flatten(children);
    const actions = flatten(action, "action");
    const { mark, classes } = stickyPart("footer", className);
    const row = (
      <div
        key="row"
        ref={ref}
        className={clx(dialog_action_cva({ align }), className)}
        {...props}
      >
        {start ? reverseKeepingText(items) : items}
      </div>
    );
    return (
      <div
        {...mark}
        className={clx(
          dialog_footer_cva({ border, align }),
          classes,
          className,
        )}
      >
        {start ? [row, ...reverseKeepingText(actions)] : [...actions, row]}
      </div>
    );
  },
);

/*========================================================================================================================*/

type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>;

const DialogTitle: ForwardRefExoticComponent<DialogTitleProps> = forwardRef(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Title
      ref={ref}
      className={clx(
        "text-body-lg text-txt-black-900 font-body font-semibold",
        className,
      )}
      {...props}
    />
  ),
);

/*========================================================================================================================*/
type DialogDescriptionProps = ComponentProps<
  typeof DialogPrimitive.Description
>;

const DialogDescription: ForwardRefExoticComponent<DialogDescriptionProps> =
  forwardRef(({ className, ...props }, ref) => (
    <DialogPrimitive.Description
      ref={ref}
      className={clx("text-txt-black-700 text-body-sm font-normal", className)}
      {...props}
    />
  ));

/*========================================================================================================================*/

/**
 * `DialogIcon` forwards a ref to its child and applies a class based on the button size.
 *
 * @component
 * @param {DialogIconProps} props - The properties for the DialogIcon component.
 * @param {ReactNode} props.children - The child element to which the ref will be forwarded.
 * @param {Ref} ref - The ref to be forwarded to the child element.
 * @returns {ReactElement} The cloned child element with the forwarded ref and applied class name.
 */

const dialog_icon_cva = cva("block stroke-[1.5px] size-10.5 shrink-0", {
  variants: {
    variant: {
      default: "",
      primary: "text-txt-primary stroke-txt-primary",
      success: "text-txt-success stroke-txt-success",
      warning: "text-txt-warning stroke-txt-warning",
      danger: "text-txt-danger stroke-txt-danger",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

interface DialogIconProps {
  variant: "default" | "primary" | "success" | "warning" | "danger";
  children: ReactElement<any, string | JSXElementConstructor<any>>;
  className?: string;
  ref?: LegacyRef<HTMLElement>;
}

const DialogIcon: ForwardRefExoticComponent<DialogIconProps> = forwardRef(
  ({ variant, children, className }, ref) => {
    return (
      <Slot ref={ref} className={clx(dialog_icon_cva({ variant }), className)}>
        {children}
      </Slot>
    );
  },
);

/*========================================================================================================================*/

DialogBody.displayName = "DialogBody";
DialogHeader.displayName = "DialogHeader";
DialogFooter.displayName = "DialogFooter";
DialogTitle.displayName = DialogPrimitive.Title.displayName;
DialogDescription.displayName = DialogPrimitive.Description.displayName;
DialogIcon.displayName = "DialogIcon";
DialogClose.displayName = DialogPrimitive.Close.displayName;
DialogContent.displayName = DialogPrimitive.Content.displayName;
DialogTrigger.displayName = DialogPrimitive.Trigger.displayName;

/*========================================================================================================================*/

export {
  Dialog,
  DialogIcon,
  DialogClose,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
};
