import {
  ComponentProps,
  Dispatch,
  forwardRef,
  ForwardRefExoticComponent,
  ReactNode,
  MouseEvent,
  SetStateAction,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@radix-ui/react-collapsible";
import { ChevronDownIcon } from "../icons/chevron-down";
import { MalaysiaFlag } from "../national-marks/malaysia-flag";
import { clx } from "../utils";
import { sharedContext } from "../utils/registry";
import { Slot } from "@radix-ui/react-slot";

interface MastheadContextValue {
  // The id the MastheadTitle renders with, which names the Masthead
  setTitleId: Dispatch<SetStateAction<string | undefined>>;
}

// Null outside a Masthead, where a MastheadTitle names nothing
const MastheadContext = sharedContext<MastheadContextValue | null>(
  "MastheadContext",
  null,
);

// Runs before the browser paints, as a layout effect. On the server it's an
// effect, which never runs there, so React 18 doesn't warn.
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A page region named by its MastheadTitle, once the page has hydrated. Its
 * ref is the `<div id="masthead">`, which gets the props, not the collapsible
 * around it.
 */
const Masthead: ForwardRefExoticComponent<ComponentProps<"div">> = forwardRef(
  (
    {
      children,
      className,
      role,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...props
    },
    ref,
  ) => {
    const [titleId, setTitleId] = useState<string | undefined>();
    const context = useMemo(() => ({ setTitleId }), []);
    // An author's name wins over the title, and an author's role other than
    // `region` takes no name from it. Worked out here, not put before the
    // props, where a wrapper's `undefined` would erase it.
    const takesTitle = !ariaLabel && (role ?? "region") === "region";
    const labelledBy = ariaLabelledBy ?? (takesTitle ? titleId : undefined);
    // Only a name makes it a region: a browser exposes no landmark without one
    const defaultRole = ariaLabel || labelledBy ? "region" : undefined;

    // useEffect(() => {
    //   const handleKeyDown = (event: KeyboardEvent) => {
    //     const details = document.getElementById(
    //       "masthead",
    //     ) as HTMLDetailsElement | null;

    //     if (
    //       event.altKey &&
    //       (event.metaKey || event.ctrlKey) &&
    //       event.key === "Enter"
    //     ) {
    //       event.preventDefault();
    //       if (details) {
    //         details.open = !details.open;
    //       }
    //     }

    //     if ((event.metaKey || event.ctrlKey) && event.key === "k") {
    //       event.preventDefault();
    //     }
    //   };

    //   document.addEventListener("keydown", handleKeyDown);
    //   return () => document.removeEventListener("keydown", handleKeyDown);
    // }, []);

    return (
      <MastheadContext.Provider value={context}>
        <Collapsible>
          <div
            ref={ref}
            id="masthead"
            role={role ?? defaultRole}
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            className={clx("bg-bg-washed print:hidden", className)}
            data-nosnippet
            {...props}
          >
            <div className="mx-auto grid w-full max-w-screen-xl transition-[grid-template-rows] duration-500 print:hidden">
              {children}
            </div>
          </div>
        </Collapsible>
      </MastheadContext.Provider>
    );
  },
);

Masthead.displayName = "Masthead";

const MastheadHeader: ForwardRefExoticComponent<ComponentProps<"div">> =
  forwardRef(({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clx(
          "px-4.5 flex items-center gap-2 overflow-x-hidden py-2 sm:py-1 md:px-6",
          className,
        )}
        {...props}
      >
        <MalaysiaFlag
          aria-hidden="true"
          className="inline-block aspect-auto w-fit shrink-0"
        />
        <div className="text-txt-black-700 text-body-sm flex w-full items-center justify-between truncate sm:justify-start">
          {children}
        </div>
      </div>
    );
  });

MastheadHeader.displayName = "MastheadHeader";

/** Its text names the Masthead, through the author's `id` or one of its own. */
const MastheadTitle: ForwardRefExoticComponent<ComponentProps<"p">> =
  forwardRef(({ children, className, id, ...props }, ref) => {
    const setTitleId = useContext(MastheadContext)?.setTitleId;
    const generatedId = useId();
    const titleId = id ?? generatedId;
    // With no children, such as a translation that hasn't loaded, it has no
    // name to give
    const isEmpty = !children;
    useBeforePaint(() => {
      if (!setTitleId || isEmpty) return;
      setTitleId(titleId);
      return () =>
        setTitleId((current) => (current === titleId ? undefined : current));
    }, [setTitleId, titleId, isEmpty]);

    return (
      <p
        ref={ref}
        id={titleId}
        className={clx(
          "text-txt-black-700 text-body-sm truncate sm:max-w-full sm:flex-grow-0",
          className,
        )}
        {...props}
      >
        {children}
      </p>
    );
  });

MastheadTitle.displayName = "MastheadTitle";

const MastheadTrigger: ForwardRefExoticComponent<ComponentProps<"button">> =
  forwardRef(({ children, onClick, className, ...props }, ref) => {
    const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
      if (onClick) onClick(event);
    };

    return (
      <CollapsibleTrigger
        ref={ref}
        className={clx(
          "text-txt-primary focus-visible:ring-fr-primary bg-otl-gray-200 group flex items-center gap-0.5 rounded-md p-1 px-1 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-inset sm:bg-transparent sm:pl-1.5 xl:rounded-sm",
          className,
        )}
        // Children name the button. With none, it shows only the chevron.
        aria-label={children ? undefined : "Toggle masthead"}
        tabIndex={0}
        onClick={handleToggle}
        {...props}
      >
        {/* Below `sm:` the text is visually hidden, but it still names the
          button, which shows only its chevron */}
        <span className="text-txt-primary tracking-[-0.01em] select-none max-sm:sr-only">
          {children}
        </span>
        {/* Turned by its own button's state, not by an open `group` around the
          masthead (#431) */}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 transform transition-transform [[data-state=open]>&]:rotate-180"
        />
      </CollapsibleTrigger>
    );
  });

MastheadTrigger.displayName = "MastheadTrigger";

const MastheadContent: ForwardRefExoticComponent<
  ComponentProps<typeof CollapsibleContent>
> = forwardRef(({ children, className, ...props }, ref) => {
  return (
    <CollapsibleContent
      ref={ref}
      className={clx(
        "data-[state=open]:animate-collapsible-slide-down data-[state=closed]:animate-collapsible-slide-up overflow-hidden",
        "motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <div className="px-4.5 gap-4.5 flex flex-col pb-6 pt-3 sm:grid-cols-2 sm:flex-row sm:pb-8 sm:pt-6 md:px-6">
        {children}
      </div>
    </CollapsibleContent>
  );
});

MastheadContent.displayName = "MastheadContent";

interface MastheadSectionProps extends ComponentProps<"div"> {
  icon: ReactNode;
  title: string;
}

const MastheadSection: ForwardRefExoticComponent<MastheadSectionProps> =
  forwardRef(({ icon, children, title, className, ...props }, ref) => {
    return (
      <div ref={ref} className={clx("flex w-full gap-3", className)} {...props}>
        <Slot className="text-txt-black-500 size-6 shrink-0">{icon}</Slot>
        <div className="space-y-1.5">
          <p className="text-txt-black-900 text-body-sm sm:text-body-md font-medium">
            {title}
          </p>
          <p className="text-txt-black-700 text-body-sm max-w-[50ch] text-balance">
            {children}
          </p>
        </div>
      </div>
    );
  });

MastheadSection.displayName = "MastheadSection";

// Exports
export {
  Masthead,
  MastheadHeader,
  MastheadTitle,
  MastheadTrigger,
  MastheadContent,
  MastheadSection,
};
