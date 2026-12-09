import { QuestionCircleIcon } from "../icons";
import { clx } from "../utils";
import { setRef } from "../utils/set-ref";
import {
  forwardRef,
  ForwardRefExoticComponent,
  ComponentProps,
  ComponentPropsWithoutRef,
  ReactNode,
  RefAttributes,
  RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { Skeleton } from "./skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

// Layout effects don't run on the server, and React 18 warns there, so the
// server gets useEffect
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// The custom properties Table sets on its scroll wrapper: how far its sticky
// parts reach into the wrapper's scrollport from the top, the left and the
// right. The wrapper's scroll padding adds 4px to each.
const coverProperties = {
  top: "--table-header-height",
  left: "--table-pin-left",
  right: "--table-pin-right",
} as const;

type Cover = Partial<Record<keyof typeof coverProperties, number>>;

/**
 * How far `table`'s sticky parts reach into its scroll wrapper once stuck:
 * a sticky header from the top (its `top` offset and its height), and the
 * last header row's cells that stick to the left or the right (each one's
 * offset and its width, the furthest of them). Sides with nothing sticky are
 * left out. Also returns the elements whose sizes these follow.
 */
function measureCover(table: HTMLTableElement) {
  const cover: Cover = {};
  const view = table.ownerDocument.defaultView;
  // Not `tHead` or `rows`, which happy-dom doesn't have
  const thead = Array.from(table.children).find(
    (child) => child.tagName === "THEAD",
  );
  if (!view || !thead) return { cover, sized: [] };
  const sticky = (element: Element) => {
    const style = view.getComputedStyle(element);
    return style.position === "sticky" ? style : undefined;
  };
  const reach = (offset: string, size: number) =>
    offset === "auto" ? undefined : (parseFloat(offset) || 0) + size;
  const furthest = (side: keyof Cover, value: number | undefined) => {
    if (value !== undefined && value > 0)
      cover[side] = Math.max(cover[side] ?? 0, value);
  };

  const header = sticky(thead);
  if (header)
    furthest("top", reach(header.top, thead.getBoundingClientRect().height));
  // Every column has a cell in the header's last row, a grouped header's too
  const cells = Array.from(thead.lastElementChild?.children ?? []);
  for (const cell of cells) {
    const style = sticky(cell);
    if (!style) continue;
    const { width } = cell.getBoundingClientRect();
    furthest("left", reach(style.left, width));
    if (style.left === "auto") furthest("right", reach(style.right, width));
  }
  return { cover, sized: [thead, ...cells] };
}

/**
 * Pads the scroll wrapper `box` by how far `table`'s sticky header and pinned
 * columns reach into it, and keeps the padding in step with their sizes, so
 * focus, `focus()` and `scrollIntoView()` stop clear of them (WCAG 2.2 SC
 * 2.4.11). Runs after every render, as pins or a header can change without
 * any size changing.
 */
function useStickyScrollPadding(
  box: RefObject<HTMLDivElement | null>,
  table: RefObject<HTMLTableElement | null>,
) {
  const observer = useRef<ResizeObserver>(undefined);
  const observed = useRef(new Set<Element>());

  const pad = useCallback(() => {
    if (!box.current || !table.current) return;
    const { cover, sized } = measureCover(table.current);
    const style = box.current.style;
    for (const [side, property] of Object.entries(coverProperties)) {
      const value = cover[side as keyof Cover];
      const next = value === undefined ? "" : `${value}px`;
      if (style.getPropertyValue(property) === next) continue;
      if (next) style.setProperty(property, next);
      else style.removeProperty(property);
    }
    // Follow the sizes of the header and its last row's cells, which change
    // with their content, a widened column or the window, and the table's,
    // which changes when a header is added or removed
    const watch = observer.current;
    if (!watch) return;
    const next = new Set<Element>([table.current, ...sized]);
    for (const element of observed.current)
      if (!next.has(element)) watch.unobserve(element);
    for (const element of next)
      if (!observed.current.has(element)) watch.observe(element);
    observed.current = next;
  }, [box, table]);

  useBeforePaint(() => {
    if (typeof ResizeObserver !== "undefined")
      observer.current = new ResizeObserver(pad);
    const wrapper = box.current;
    return () => {
      observer.current?.disconnect();
      observer.current = undefined;
      observed.current = new Set();
      for (const property of Object.values(coverProperties))
        wrapper?.style.removeProperty(property);
    };
  }, [box, pad]);

  useBeforePaint(pad);
}

const Table: ForwardRefExoticComponent<ComponentProps<"table">> = forwardRef(
  ({ className, ...props }, ref) => {
    const box = useRef<HTMLDivElement>(null);
    const table = useRef<HTMLTableElement | null>(null);
    // The `<table>` goes to the author's ref too. A cleanup it returns runs
    // on unmount, in place of a call with `null`.
    const tableRef = useCallback(
      (node: HTMLTableElement | null) => {
        table.current = node;
        const cleanup = setRef(ref, node);
        if (typeof cleanup === "function")
          return () => {
            table.current = null;
            cleanup();
          };
      },
      [ref],
    );
    useStickyScrollPadding(box, table);

    return (
      <div
        ref={box}
        className={clx(
          "relative isolate w-full overflow-auto",
          // The sticky header's and pinned columns' sizes, measured above,
          // and 4px more, so a focused control's ring and forced-colours
          // outline clear them too. An unset size leaves its side `auto`.
          "scroll-pt-[calc(var(--table-header-height)+4px)] scroll-pr-[calc(var(--table-pin-right)+4px)] scroll-pb-1 scroll-pl-[calc(var(--table-pin-left)+4px)]",
          className,
        )}
      >
        <table
          ref={tableRef}
          className="w-full caption-bottom border-separate border-spacing-0 text-sm"
          {...props}
        />
      </div>
    );
  },
);
Table.displayName = "Table";

const TableHeader: ForwardRefExoticComponent<ComponentProps<"thead">> =
  forwardRef(({ className, ...props }, ref) => (
    <thead ref={ref} className={clx("sticky top-0 z-20", className)} {...props} />
  ));
TableHeader.displayName = "TableHeader";

const TableBody: ForwardRefExoticComponent<ComponentProps<"tbody">> =
  forwardRef(({ className, ...props }, ref) => (
    <tbody ref={ref} className={clx(className)} {...props} />
  ));
TableBody.displayName = "TableBody";

const TableFooter: ForwardRefExoticComponent<ComponentProps<"tfoot">> =
  forwardRef(({ className, ...props }, ref) => (
    <tfoot
      ref={ref}
      className={clx(
        "font-medium",
        "[&_td]:border-otl-gray-200 [&_td]:border-y-2",
        className,
      )}
      {...props}
    />
  ));
TableFooter.displayName = "TableFooter";

const TableRow: ForwardRefExoticComponent<ComponentProps<"tr">> = forwardRef(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={clx(
        "*:border-otl-gray-200 *:border-b",
        "first:[&_th]:border-t-2 last:[&_th]:border-b-2 only:[&_th]:border-t-0",
        className,
      )}
      {...props}
    />
  ),
);
TableRow.displayName = "TableRow";

const TableHead: ForwardRefExoticComponent<ComponentProps<"th">> = forwardRef(
  ({ className, ...props }, ref) => (
    <th
      ref={ref}
      className={clx(
        "text-txt-black-500 min-h-[30px] py-3 pr-3 text-left align-middle text-xs font-medium",
        "[&:has([role=checkbox])]:w-8 [&:has([role=checkbox])]:pl-1",
        "[&:has([role=radio])]:w-8 [&:has([role=radio])]:pl-1",
        className,
      )}
      {...props}
    />
  ),
);
TableHead.displayName = "TableHead";

const TableCell: ForwardRefExoticComponent<ComponentProps<"td">> = forwardRef(
  ({ className, ...props }, ref) => (
    <td
      ref={ref}
      role="gridcell"
      tabIndex={-1}
      className={clx(
        "border-otl-gray-200 text-txt-black-900 border-b py-1.5 pr-3 align-middle text-sm leading-[33.11px]",
        // Inset, so the table's scroll wrapper, its sticky header and the
        // neighbouring cells' fills don't hide the ring
        "focus-visible:ring-fr-primary rounded-[1px] focus-visible:ring-3 focus-visible:outline-hidden focus-visible:ring-inset",
        "[&:has([role=checkbox])]:w-8 [&:has([role=checkbox])]:pl-1",
        // A Radix radio has the role; DataTable's native radio input doesn't
        "[&:has([role=radio])]:w-8 [&:has([role=radio])]:pl-1",
        "[&:has(input[type=radio])]:w-8 [&:has(input[type=radio])]:pl-1",
        className,
      )}
      {...props}
    />
  ),
);
TableCell.displayName = "TableCell";

const TableCaption: ForwardRefExoticComponent<ComponentProps<"caption">> =
  forwardRef(({ className, ...props }, ref) => (
    <caption
      ref={ref}
      className={clx("text-txt-black-500 mt-4 text-sm", className)}
      {...props}
    />
  ));
TableCaption.displayName = "TableCaption";

/** The props TableTooltip passes to the tooltip root */
type TableTooltipRootProps = Pick<
  ComponentProps<typeof Tooltip>,
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "delayDuration"
  | "disableHoverableContent"
>;

/**
 * The tooltip root's props, the tooltip's content as `children`, and the
 * trigger button's other props. The trigger renders its own icon, so it
 * takes no `children` or `asChild`.
 */
interface TableTooltipProps
  extends
    Omit<
      ComponentPropsWithoutRef<typeof TooltipTrigger>,
      "children" | "asChild"
    >,
    TableTooltipRootProps {
  /** The tooltip's content */
  children?: ReactNode;
  /**
   * Accessible name of the trigger, a question-mark icon. Screen readers
   * announce it; it isn't shown. Set it in your site's language. An
   * `undefined` name gets the default too.
   * @default "Tooltip"
   */
  "aria-label"?: string;
}

const TableTooltip: ForwardRefExoticComponent<
  TableTooltipProps & RefAttributes<HTMLButtonElement>
> = forwardRef<HTMLButtonElement, TableTooltipProps>(
  (
    {
      children,
      open,
      defaultOpen,
      onOpenChange,
      delayDuration,
      disableHoverableContent,
      "aria-label": ariaLabel = "Tooltip",
      className,
      ...props
    },
    ref,
  ) => {
    return (
      <Tooltip
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        delayDuration={delayDuration}
        disableHoverableContent={disableHoverableContent}
      >
        <TooltipTrigger
          ref={ref}
          aria-label={ariaLabel}
          className={clx(
            // A 24×24 hit area around the 16px icon, drawn by a pseudo-element
            // so the trigger's own box, which the focus ring draws around,
            // and the layout stay as they were
            "relative cursor-help after:absolute after:-inset-1",
            className,
          )}
          {...props}
        >
          <QuestionCircleIcon className="text-txt-black-500 size-4" />
        </TooltipTrigger>
        <TooltipContent side="top" align="center">
          {children}
        </TooltipContent>
      </Tooltip>
    );
  },
);
TableTooltip.displayName = "TableTooltip";

const TableSkeleton: ForwardRefExoticComponent<ComponentProps<"div">> =
  forwardRef((props, ref) => <Skeleton ref={ref} {...props} shape="line" />);

TableSkeleton.displayName = "TableSkeleton";

const TableEmpty: ForwardRefExoticComponent<ComponentProps<"td">> = forwardRef(
  ({ className, children, colSpan = 100, ...props }, ref) => {
    return (
      <TableCell
        ref={ref}
        colSpan={colSpan}
        className={clx("text-txt-black-500 py-8 text-center", className)}
        {...props}
      >
        {children || "No data available"}
      </TableCell>
    );
  },
);
TableEmpty.displayName = "TableEmpty";

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TableTooltip,
  TableSkeleton,
  TableEmpty,
};
