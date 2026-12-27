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
 * The custom property Table sets on its scroll wrapper for the `n`th cell of
 * its header's last row that sticks to `side`, counted from that side's edge:
 * the summed rendered widths of the cells before it on that side. DataTable's
 * pinned cells stick at it, and spell the same name.
 */
const pinProperty = (side: "left" | "right", n: number) =>
  `--table-pin-${side}-${n}`;

/**
 * The custom property Table sets to `auto` on its scroll wrapper while the
 * columns pinned to `side` scroll with the table, for want of room (ADR-0022).
 * DataTable's pinned cells read it, and spell the same name.
 */
const releaseProperty = (side: "left" | "right") =>
  `--table-pin-${side}-release`;

/**
 * The least room, in pixels, that pinned columns leave the others. With less,
 * the right ones scroll with the table, and then the left ones.
 */
const leastRoom = 100;

/** A header cell that sticks to a side, and the width it renders */
type PinnedCell = { cell: Element; width: number };

/**
 * The parts of `table` that stick in its scroll wrapper: its header, if it
 * sticks, and the last header row's cells that stick to the left or the
 * right, each with its side and rendered width. Left cells are in DOM order,
 * right cells from the right edge in.
 */
function findSticky(table: HTMLTableElement) {
  const view = table.ownerDocument.defaultView;
  // Not `tHead` or `rows`, which happy-dom doesn't have
  const thead = Array.from(table.children).find(
    (child) => child.tagName === "THEAD",
  );
  if (!view || !thead) return undefined;
  const sticky = (element: Element) => {
    const style = view.getComputedStyle(element);
    return style.position === "sticky" ? style : undefined;
  };
  // Every column has a cell in the header's last row, a grouped header's too
  const cells = Array.from(thead.lastElementChild?.children ?? []);
  const pinned = { left: [] as PinnedCell[], right: [] as PinnedCell[] };
  for (const cell of cells) {
    const style = sticky(cell);
    if (!style) continue;
    const side =
      style.left !== "auto" ? "left" : style.right !== "auto" ? "right" : "";
    if (!side) continue;
    pinned[side].push({ cell, width: cell.getBoundingClientRect().width });
  }
  pinned.right.reverse();
  return { view, thead, header: sticky(thead), cells, pinned };
}

type Sticky = NonNullable<ReturnType<typeof findSticky>>;

/**
 * Each pinned cell's offset on its side, by its `pinProperty`: the summed
 * rendered widths of the cells before it on that side
 */
function measureOffsets({ pinned }: Sticky) {
  const offsets: Record<string, string> = {};
  for (const side of ["left", "right"] as const) {
    let offset = 0;
    pinned[side].forEach(({ width }, n) => {
      offsets[pinProperty(side, n)] = `${offset}px`;
      offset += width;
    });
  }
  return offsets;
}

/**
 * How far `table`'s sticky parts reach into its scroll wrapper once stuck:
 * a sticky header from the top (its `top` offset and its height), and the
 * last header row's cells that stick to the left or the right (each one's
 * offset, as it resolves now, and its width, the furthest of them). Sides
 * with nothing sticky are left out.
 */
function measureCover({ view, thead, header, pinned }: Sticky) {
  const cover: Cover = {};
  const reach = (offset: string, size: number) =>
    offset === "auto" ? undefined : (parseFloat(offset) || 0) + size;
  const furthest = (side: keyof Cover, value: number | undefined) => {
    if (value !== undefined && value > 0)
      cover[side] = Math.max(cover[side] ?? 0, value);
  };

  if (header)
    furthest("top", reach(header.top, thead.getBoundingClientRect().height));
  for (const side of ["left", "right"] as const)
    for (const { cell, width } of pinned[side])
      furthest(side, reach(view.getComputedStyle(cell)[side], width));
  return cover;
}

/**
 * Sets the custom properties in `values` on `style`, and removes those in
 * `previous` that `values` doesn't have. Returns the names it set.
 */
function setProperties(
  style: CSSStyleDeclaration,
  values: Record<string, string>,
  previous: Iterable<string>,
) {
  for (const property of previous)
    if (!(property in values)) style.removeProperty(property);
  for (const [property, value] of Object.entries(values))
    if (style.getPropertyValue(property) !== value)
      style.setProperty(property, value);
  return new Set(Object.keys(values));
}

/**
 * Scrolls `box` sideways until its focused control, if it has one, is clear of
 * its edges and of what `cover` says sticks there. The page doesn't scroll, as
 * it would with `scrollIntoView()`: the control may be far off screen.
 */
function revealFocus(box: HTMLElement, cover: Cover) {
  const { activeElement } = box.ownerDocument;
  if (!activeElement || !box.contains(activeElement)) return;
  const control = activeElement.getBoundingClientRect();
  const left = box.getBoundingClientRect().left + box.clientLeft;
  // 4px more, as in the scroll padding
  const start = left + (cover.left ?? 0) + 4;
  const end = left + box.clientWidth - (cover.right ?? 0) - 4;
  if (control.left < start) box.scrollLeft += control.left - start;
  else if (control.right > end)
    box.scrollLeft += Math.min(control.right - end, control.left - start);
}

/**
 * Publishes, on the scroll wrapper `box`, the offset each of `table`'s
 * pinned header cells sticks at (#288), and pads `box` by how far its sticky
 * header and pinned columns reach into it, so focus, `focus()` and
 * `scrollIntoView()` stop clear of them (WCAG 2.2 SC 2.4.11). Both follow
 * the sizes of the header and its cells in one measurement, so the padding
 * is never a step behind the offsets. Where the pinned columns leave the
 * others too little room, it releases them, a side at a time (ADR-0022). Runs
 * after every render too, as pins or a header can change without any size
 * changing.
 */
function useStickyMeasurements(
  box: RefObject<HTMLDivElement | null>,
  table: RefObject<HTMLTableElement | null>,
) {
  const observer = useRef<ResizeObserver>(undefined);
  const observed = useRef(new Set<Element>());
  const published = useRef(new Set<string>());
  const released = useRef(new Set<"left" | "right">());

  const pad = useCallback(() => {
    if (!box.current || !table.current) return;
    const { style, clientWidth, scrollWidth } = box.current;
    // Released cells don't stick, so measure with every side pinned
    for (const side of released.current)
      style.removeProperty(releaseProperty(side));
    const sticky = findSticky(table.current);
    // The offsets first, so the cover reads the offsets they resolve to
    const offsets = sticky ? measureOffsets(sticky) : {};
    published.current = setProperties(style, offsets, published.current);
    let cover = sticky ? measureCover(sticky) : {};
    const release = new Set<"left" | "right">();
    if (sticky && scrollWidth > clientWidth)
      for (const side of ["right", "left"] as const) {
        const room = clientWidth - (cover.left ?? 0) - (cover.right ?? 0);
        if (room >= leastRoom) break;
        if (cover[side] === undefined) continue;
        style.setProperty(releaseProperty(side), "auto");
        release.add(side);
        // Measured again, as a cell an author makes sticky on a plain Table
        // doesn't read the property, and still sticks
        cover = measureCover(sticky);
      }
    // A control in a column that has just let go can be out of view
    const letGo = [...release].some((side) => !released.current.has(side));
    released.current = release;
    if (letGo) revealFocus(box.current, cover);
    const sizes: Record<string, string> = {};
    for (const [side, property] of Object.entries(coverProperties)) {
      const value = cover[side as keyof Cover];
      if (value !== undefined) sizes[property] = `${value}px`;
    }
    setProperties(style, sizes, Object.values(coverProperties));
    // Follow the sizes of the header and its last row's cells, which change
    // with their content, a widened column or the window, the table's, which
    // changes when a header is added or removed, and the wrapper's, which
    // changes the room pinned columns leave
    const watch = observer.current;
    if (!watch) return;
    const next = new Set<Element>(
      sticky
        ? [box.current, table.current, sticky.thead, ...sticky.cells]
        : [box.current, table.current],
    );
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
      for (const property of [
        ...Object.values(coverProperties),
        ...published.current,
        ...[...released.current].map(releaseProperty),
      ])
        wrapper?.style.removeProperty(property);
      published.current = new Set();
      released.current = new Set();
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
    useStickyMeasurements(box, table);

    return (
      <div
        ref={box}
        className={clx(
          "relative isolate w-full overflow-auto",
          // A table inside a cell of another doesn't take its releases
          "[--table-pin-left-release:initial] [--table-pin-right-release:initial]",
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
    <thead
      ref={ref}
      className={clx("sticky top-0 z-20", className)}
      {...props}
    />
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
          <QuestionCircleIcon
            aria-hidden="true"
            className="text-txt-black-500 size-4"
          />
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
