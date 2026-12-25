import React, {
  ComponentProps,
  FocusEvent,
  forwardRef,
  ForwardRefExoticComponent,
  isValidElement,
  MouseEvent,
  ReactNode,
  useContext,
  useState,
} from "react";
import { clx } from "../utils";
import { EllipsisIcon } from "../icons/ellipsis";
import { Button, ButtonIcon, type ButtonProps } from "./button";
import { ChevronLeftIcon } from "../icons/chevron-left";
import { ChevronRightIcon } from "../icons/chevron-right";
import { Slot } from "@radix-ui/react-slot";
import { usePagination } from "../hooks/use-pagination";
import { sharedContext } from "../utils/registry";
import { isButton } from "../utils/button-mark";
import { composeEventHandlers } from "../utils/compose-event-handlers";
import { keptDisabledLook } from "../utils/kept-disabled";

// The English default names. The parts set them, and AutoPagination sets
// them again where it passes a label prop through to a part.
const PREVIOUS_LABEL = "previous page";
const NEXT_LABEL = "next page";
const pageLabelOf = (page: number) => `page ${page}`;
const ELLIPSIS_LABEL = "More pages";

/**
 * Props for Pagination component.
 * @typedef PaginatorProps
 * @property {number} page - The current page number.
 * @property {number} limit - The number of items per page
 * @property {number} count - The total number of items
 * @property {"default" | "simple" | "full"} [type="default"] - The variation of the pagination: `default`, `simple` or `full`. Defaults to `default`.
 * @property {function} onPageChange - function which tracks the page
 */
export interface PaginatorProps {
  page: number;
  limit: number;
  count: number;
  onPageChange: (page: number) => void;
  /**
   * The variation of the pagination: `default`, `simple` or `full`
   * @default "default"
   */
  type?: "default" | "simple" | "full";
}

// What PaginationContext carries: Pagination's props, with `type` always
// set, and the number of pages
type PaginationContextValue = Omit<PaginatorProps, "type"> & {
  type: NonNullable<PaginatorProps["type"]>;
  totalPages: number;
};

const PaginationContext = sharedContext<PaginationContextValue>(
  "PaginationContext",
  {
    page: 1,
    count: 0,
    limit: 6,
    totalPages: 0,
    type: "default",
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onPageChange: (page) => {},
  },
);

interface PaginationProps extends ComponentProps<"nav">, PaginatorProps {}

/**
 * Component that allows users to navigate through a large set of content divided into discrete pages.
 * @component
 * @example
 * <Pagination propName="value" />
 */
const Pagination: ForwardRefExoticComponent<PaginationProps> = forwardRef(
  (
    {
      count,
      limit,
      page,
      children,
      className,
      type = "default",
      onPageChange,
      ...props
    },
    ref,
  ) => {
    const totalPages = Math.ceil(count / limit);
    return (
      <PaginationContext.Provider
        value={{ count, limit, page, totalPages, type, onPageChange }}
      >
        <nav
          ref={ref}
          role="navigation"
          aria-label="pagination"
          className={clx("text-body-md flex w-full justify-center", className)}
          {...props}
        >
          {children}
        </nav>
      </PaginationContext.Provider>
    );
  },
);

Pagination.displayName = "Pagination";

const PaginationContent: ForwardRefExoticComponent<ComponentProps<"ul">> =
  forwardRef(({ className, ...props }, ref) => (
    <ul
      ref={ref}
      // Items that don't fit on one row wrap onto the next, each row centred.
      // On one row, the <nav> would centre the list past the page's start
      // edge, where nothing can scroll to it (#383).
      className={clx(
        "flex flex-row flex-wrap items-center justify-center gap-4",
        className,
      )}
      {...props}
    />
  ));
PaginationContent.displayName = "PaginationContent";

const PaginationItem: ForwardRefExoticComponent<ComponentProps<"li">> =
  forwardRef(({ className, ...props }, ref) => (
    <li ref={ref} className={clx("rounded-md", className)} {...props} />
  ));
PaginationItem.displayName = "PaginationItem";

type PreviousNextProps = ComponentProps<"button"> & { asChild?: boolean };

// What PaginationPrevious and PaginationNext do on a click, with `asChild`
// or without: go to page `to`, or, at their end of the range, where they're
// `disabled`, prevent the click, so a link child doesn't navigate, and
// change no page. The author's `onClick` runs first, and calling
// `preventDefault()` there skips it. With `asChild`, Slot runs the child's
// own `onClick` before both.
const onClickTo = (
  onClick: PreviousNextProps["onClick"],
  disabled: boolean,
  to: number,
  onPageChange: (page: number) => void,
) =>
  composeEventHandlers(onClick, (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) event.preventDefault();
    else onPageChange(to);
  });

// Whether PaginationPrevious or PaginationNext has focus, and the handlers
// that follow it, which run the author's first. A press that reaches the end
// of the range disables the button that has focus, and native `disabled`
// would drop focus to `<body>`. So while it has focus it's `aria-disabled`
// instead, and does nothing on a press. Moving focus to its place would let
// the next Enter press the opposite button, and go back a page (ADR-0019).
const useFocused = ({
  onFocus,
  onBlur,
}: Pick<PreviousNextProps, "onFocus" | "onBlur">) => {
  const [focused, setFocused] = useState(false);
  // A window that loses focus sends its focused element a `blur` too, but
  // the element stays the document's active one
  const follow = ({ currentTarget }: FocusEvent<HTMLButtonElement>) =>
    setFocused(currentTarget.ownerDocument.activeElement === currentTarget);
  return {
    focused,
    handlers: {
      onFocus: (event: FocusEvent<HTMLButtonElement>) => {
        onFocus?.(event);
        follow(event);
      },
      onBlur: (event: FocusEvent<HTMLButtonElement>) => {
        onBlur?.(event);
        follow(event);
      },
    },
  };
};

// The disabled state an `asChild` PaginationPrevious or PaginationNext gives
// `child` at its end of the range: native `disabled` when the child renders
// a <button>, which is a <button> or a MYDS Button that isn't itself
// `asChild`, and `aria-disabled` on any other child, such as a link, which
// `disabled` isn't valid on, or on a button that has focus, which a MYDS
// Button then draws as disabled. Set before the props, so the author's own
// `disabled` or `aria-disabled` wins, and the child's own wins over both.
const disabledStateOf = (
  disabled: boolean,
  focused: boolean,
  child: ReactNode,
  authorsDisabled: boolean | undefined,
): Pick<
  ComponentProps<"button">,
  "disabled" | "aria-disabled" | "className"
> => {
  if (!disabled) return {};
  if (
    !isValidElement<ButtonProps>(child) ||
    (child.type !== "button" && (!isButton(child.type) || child.props.asChild))
  )
    return { "aria-disabled": true };
  const kept =
    focused && (child.props.disabled ?? authorsDisabled) === undefined;
  if (!kept) return { disabled };
  return {
    "aria-disabled": true,
    className:
      child.type === "button"
        ? undefined
        : keptDisabledLook(child.props.variant),
  };
};

// The props an author gives PaginationPrevious or PaginationNext, without a
// `disabled` or `aria-disabled` of `undefined`. A wrapper that forwards one
// it wasn't given passes that, and it would remove the part's own (#528).
const withoutUndefinedState = <
  Props extends Pick<ComponentProps<"button">, "disabled" | "aria-disabled">,
>({
  disabled,
  "aria-disabled": ariaDisabled,
  ...props
}: Props) => ({
  ...props,
  ...(disabled !== undefined && { disabled }),
  ...(ariaDisabled !== undefined && { "aria-disabled": ariaDisabled }),
});

const PaginationPrevious: ForwardRefExoticComponent<PreviousNextProps> =
  forwardRef(({ asChild, children, className, onClick, ...rest }, ref) => {
    const { page, onPageChange } = useContext(PaginationContext);
    const disabled = page <= 1;
    const handleClick = onClickTo(onClick, disabled, page - 1, onPageChange);

    const { focused, handlers } = useFocused(rest);
    const props = { ...withoutUndefinedState(rest), ...handlers };

    // The child keeps the page change and the disabled state. It gets no
    // name and no classes: name and style your own element.
    if (asChild) {
      const state = disabledStateOf(disabled, focused, children, rest.disabled);
      return (
        <Slot
          ref={ref}
          {...state}
          {...props}
          className={
            state.className ? clx(state.className, className) : className
          }
          onClick={handleClick}
        >
          {children}
        </Slot>
      );
    }
    const kept = disabled && focused && rest.disabled === undefined;

    return (
      <Button
        ref={ref}
        variant={"default-outline"}
        size={"medium"}
        disabled={disabled && !kept}
        aria-disabled={kept || undefined}
        className={clx(
          disabled && "shadow-transparent",
          kept && keptDisabledLook("default-outline"),
          className,
        )}
        // Children name the button. With none, it shows only the chevron.
        aria-label={children ? undefined : PREVIOUS_LABEL}
        {...props}
        onClick={handleClick}
      >
        <ButtonIcon>
          <ChevronLeftIcon aria-hidden="true" />
        </ButtonIcon>
        {children}
      </Button>
    );
  });

PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext: ForwardRefExoticComponent<PreviousNextProps> = forwardRef(
  ({ asChild, children, className, onClick, ...rest }, ref) => {
    const { page, totalPages, onPageChange } = useContext(PaginationContext);
    // The last page, or past it, as page 1 is with no pages
    const disabled = page >= totalPages;
    const handleClick = onClickTo(onClick, disabled, page + 1, onPageChange);

    const { focused, handlers } = useFocused(rest);
    const props = { ...withoutUndefinedState(rest), ...handlers };

    // The child keeps the page change and the disabled state. It gets no
    // name and no classes: name and style your own element.
    if (asChild) {
      const state = disabledStateOf(disabled, focused, children, rest.disabled);
      return (
        <Slot
          ref={ref}
          {...state}
          {...props}
          className={
            state.className ? clx(state.className, className) : className
          }
          onClick={handleClick}
        >
          {children}
        </Slot>
      );
    }
    const kept = disabled && focused && rest.disabled === undefined;

    return (
      <Button
        ref={ref}
        variant={"default-outline"}
        size={"medium"}
        disabled={disabled && !kept}
        aria-disabled={kept || undefined}
        className={clx(
          disabled && "shadow-transparent",
          kept && keptDisabledLook("default-outline"),
          className,
        )}
        // Children name the button. With none, it shows only the chevron.
        aria-label={children ? undefined : NEXT_LABEL}
        {...props}
        onClick={handleClick}
      >
        {children}
        <ButtonIcon>
          <ChevronRightIcon aria-hidden="true" />
        </ButtonIcon>
      </Button>
    );
  },
);

PaginationNext.displayName = "PaginationNext";

const PaginationNumber: ForwardRefExoticComponent<
  ComponentProps<"button"> & { number: number }
> = forwardRef(({ number, className, onClick, ...props }, ref) => {
  const { page, onPageChange } = useContext(PaginationContext);
  const isActive = page === number;
  const handleClickPage = () => {
    onPageChange(number);
  };
  return (
    <Button
      ref={ref}
      variant={"default-ghost"}
      size={"medium"}
      className={clx(
        // Forced colours paint the fill as Canvas, and Button's transparent
        // border in the text colour, on every page. Paint that border Canvas
        // on the other pages, so only the current one is boxed (#375).
        isActive
          ? "bg-bg-washed-active"
          : "forced-colors:not-hover:border-[Canvas]",
        "h-10 w-10 items-center justify-center",
        className,
      )}
      aria-label={pageLabelOf(number)}
      // Screen readers announce which page is current, which the fill shows
      // only by sight. An author's `aria-current` replaces it; the fill still
      // follows the current page.
      aria-current={isActive ? "page" : undefined}
      {...props}
      onClick={composeEventHandlers(onClick, handleClickPage)}
    >
      {number}
    </Button>
  );
});

PaginationNumber.displayName = "PaginationNumber";

// `content` replaces the <p>'s RDFa `content` attribute, a string, so that
// it takes any React node
const PaginationLabel: ForwardRefExoticComponent<
  Omit<ComponentProps<"p">, "content"> & { content?: ReactNode }
> = forwardRef(({ className, content, ...props }, ref) => {
  const { page, totalPages, type } = useContext(PaginationContext);
  return (
    <p ref={ref} className={clx("text-txt-black-700", className)} {...props}>
      {content ? content : type === "full" && `Page ${page} of ${totalPages}`}
    </p>
  );
});

PaginationLabel.displayName = "PaginationLabel";

const PaginationEllipsis: ForwardRefExoticComponent<ComponentProps<"span">> =
  forwardRef(({ className, children = ELLIPSIS_LABEL, ...props }, ref) => (
    <span
      ref={ref}
      className={clx("flex size-8 items-center justify-center", className)}
      {...props}
    >
      <EllipsisIcon aria-hidden className="text-txt-black-700 size-4" />
      <span className="sr-only">{children}</span>
    </span>
  ));
PaginationEllipsis.displayName = "PaginationEllipsis";

interface AutoPaginationProps extends ComponentProps<"nav">, PaginatorProps {
  maxDisplay?: number;
  next?: ReactNode;
  previous?: ReactNode;
  fullText?: string;
  /**
   * Names the previous button. With `type="default"` the button shows only a
   * chevron, so screen readers announce this name and it isn't shown. With
   * `type="simple"` or `type="full"` it is the button's visible text, which
   * also names it. Not used when you pass `previous`. Set it in your site's
   * language.
   * @default "previous page" with `type="default"`; "Previous" with `type="simple"` or `type="full"`
   */
  previousLabel?: string;
  /**
   * Names the next button. With `type="default"` the button shows only a
   * chevron, so screen readers announce this name and it isn't shown. With
   * `type="simple"` or `type="full"` it is the button's visible text, which
   * also names it. Not used when you pass `next`. Set it in your site's
   * language.
   * @default "next page" with `type="default"`; "Next" with `type="simple"` or `type="full"`
   */
  nextLabel?: string;
  /**
   * Names each page button with `type="default"`, from its page number.
   * Screen readers announce it; the button shows the number. Set it in your
   * site's language.
   * @default (page) => `page ${page}`
   */
  pageLabel?: (page: number) => string;
  /**
   * Text each ellipsis with `type="default"` announces where pages are
   * skipped. Screen readers announce it; it isn't shown. Set it in your
   * site's language.
   * @default "More pages"
   */
  ellipsisLabel?: string;
}

const AutoPagination: ForwardRefExoticComponent<AutoPaginationProps> =
  forwardRef(
    (
      {
        type = "default",
        maxDisplay = 4,
        next,
        previous,
        fullText,
        previousLabel,
        nextLabel,
        pageLabel = pageLabelOf,
        ellipsisLabel = ELLIPSIS_LABEL,
        ...props
      },
      ref,
    ) => {
      const { visiblePages } = usePagination({
        count: props.count,
        limit: props.limit,
        page: props.page,
        maxDisplay,
      });

      // `simple` and `full` wrap below `sm:` only. From there up, long labels
      // wrap inside their own item instead.
      if (type === "simple") {
        return (
          <Pagination ref={ref} type={type} {...props}>
            <PaginationContent className="sm:flex-nowrap">
              <PaginationItem>
                {previous || (
                  <PaginationPrevious>
                    {previousLabel ?? "Previous"}
                  </PaginationPrevious>
                )}
              </PaginationItem>
              <PaginationItem>
                <PaginationLabel />
              </PaginationItem>
              <PaginationItem>
                {next || <PaginationNext>{nextLabel ?? "Next"}</PaginationNext>}
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        );
      }
      if (type === "full") {
        return (
          <Pagination ref={ref} type={type} {...props}>
            <PaginationContent className="w-[512px] sm:flex-nowrap">
              <PaginationItem className="flex-1">
                <PaginationLabel content={fullText} />
              </PaginationItem>
              <PaginationItem>
                {previous || (
                  <PaginationPrevious>
                    {previousLabel ?? "Previous"}
                  </PaginationPrevious>
                )}
              </PaginationItem>

              <PaginationItem>
                {next || <PaginationNext>{nextLabel ?? "Next"}</PaginationNext>}
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        );
      }

      return (
        <Pagination ref={ref} type={type} {...props}>
          <PaginationContent>
            <PaginationItem>
              {previous || (
                <PaginationPrevious
                  aria-label={previousLabel ?? PREVIOUS_LABEL}
                />
              )}
            </PaginationItem>
            {visiblePages.map((page, index) => (
              <PaginationItem key={index}>
                {page === "..." ? (
                  <PaginationEllipsis>{ellipsisLabel}</PaginationEllipsis>
                ) : (
                  typeof page === "number" && (
                    <PaginationNumber
                      number={page}
                      aria-label={pageLabel(page)}
                    />
                  )
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              {next || <PaginationNext aria-label={nextLabel ?? NEXT_LABEL} />}
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      );
    },
  );

export {
  Pagination,
  PaginationContext,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLabel,
  PaginationNext,
  PaginationNumber,
  PaginationPrevious,
  AutoPagination,
};

export type { AutoPaginationProps };
