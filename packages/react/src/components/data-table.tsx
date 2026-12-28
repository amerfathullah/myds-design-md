import {
  type CellContext,
  type Column,
  type ColumnDef as TanStackColumnDef,
  type ExpandedState,
  type Header,
  type HeaderGroup,
  type ReactTable,
  type Row,
  type RowData,
  type RowSelectionState,
  columnFacetingFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createExpandedRowModel,
  createFacetedUniqueValues,
  createSortedRowModel,
  flexRender,
  metaHelper,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  TableTooltip,
} from "./table";
import {
  CSSProperties,
  FunctionComponent,
  ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ColumnCollapseIcon } from "../icons/column-collapse";
import { ColumnExpandIcon } from "../icons/column-expand";
import { clx } from "../utils";
import { moveFocusPast } from "../utils/focus";
import { Button, ButtonIcon } from "./button";
import {
  ChevronRightIcon,
  FilterAscIcon,
  FilterDescIcon,
  FilterIcon,
  ReloadIcon,
} from "../icons";
import { Checkbox } from "./checkbox";
import { cva } from "class-variance-authority";
import { sharedContext } from "../utils/registry";
/**
 * The `meta` of a DataTable column definition
 * @see https://tanstack.com/table/latest/docs/guide/table-and-column-meta
 */
interface DataTableColumnMeta {
  /**
   * Classes for the column's header cell and its body cells. A cell has no
   * left padding, so a column whose cells start with a link, button or other
   * focusable control needs `{ cell: "pl-1", header: "pl-1" }`, or its focus
   * ring loses its left side: in the first column, in a collapsed widenable
   * column, and after a left-pinned column. A right-pinned
   * column's own `pl-2` already leaves room.
   */
  className?: {
    header?: string;
    cell?: string;
  };
  sortable?: boolean;
  /**
   * Makes a leaf column widenable: its header gets a widen button, and until
   * the column is widened, its cells truncate their text to one line, capped
   * at 230px. Every other column wraps. It does nothing on a column group.
   */
  expandable?: boolean;
  tooltip?: ReactNode;
  /**
   * Accessible name of the header's tooltip trigger, a question-mark icon,
   * that `tooltip` adds. Screen readers announce it; it isn't shown. Set it
   * in your site's language.
   * @default "Tooltip"
   */
  tooltipLabel?: string;
  /**
   * Accessible name of the header's sort button, which `sortable` adds. It
   * replaces the whole default name, whose `{header}` is the text the header
   * renders ("Sort column" if it renders none). Screen readers announce it;
   * it isn't shown. Set it in your site's language.
   * @default "Sort by {header}"
   */
  sortLabel?: string;
  /**
   * Accessible name of the header's widen button, which `expandable` adds.
   * It replaces the whole default name, whose `{header}` is the text the
   * header renders ("Widen column" if it renders none). Screen readers
   * announce it; it isn't shown. Set it in your site's language.
   * @default "Widen {header}"
   */
  widenLabel?: string;
}

/**
 * The TanStack Table features DataTable registers. Only their APIs exist on the
 * table, column, row and cell objects that column definitions receive.
 * - Visibility orders `row.getVisibleCells()` by pinned region, and ordering
 *   provides `column.getIsLastColumn()` for the pinned-edge shadow.
 * - Pagination and faceting keep `table.getRowCount()` and
 *   `column.getFacetedUniqueValues()`: without a paginated row model, no rows
 *   are sliced.
 */
const dataTableFeatures = tableFeatures({
  columnVisibilityFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnFacetingFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  expandedRowModel: createExpandedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  sortedRowModel: createSortedRowModel(),
  sortFns,
  columnMeta: metaHelper<DataTableColumnMeta>(),
});
type DataTableFeatures = typeof dataTableFeatures;

type ColumnDef<TData extends RowData, TValue = unknown> = TanStackColumnDef<
  DataTableFeatures,
  TData,
  TValue
>;

/**
 * An accessible name for each row's control: a string names every row's
 * control, and a function is called with each row and returns its name
 */
type RowLabel<TData extends RowData> =
  string | ((row: Row<DataTableFeatures, TData>) => string);

interface DataTableProps<TData extends Record<string, any>> {
  className?: string;
  /**
   * Accessible name of the `<table>`. Screen readers announce it; it isn't
   * shown. Set it in your site's language, and use it only when the page
   * shows no title for the table: otherwise point `aria-labelledby` at that
   * title. `aria-labelledby` wins over it. The table has no default name.
   */
  "aria-label"?: string;
  /**
   * The id of a visible element, usually a heading above the table, whose
   * text names the `<table>`. The id must be unique on the page, so a
   * component that renders more than once makes it with `useId()`. It wins
   * over `aria-label`. The table has no default name.
   */
  "aria-labelledby"?: string;
  columns: ColumnDef<TData>[];
  data: TData[];
  loading?: boolean;
  selection?: {
    id_by: keyof TData;
    mode: "checkbox" | "radio";
    onSelectionChange?: (value: string[]) => void;
    enableRowSelection?:
      boolean | ((row: Row<DataTableFeatures, TData>) => boolean);
    enableSubRowSelection?:
      boolean | ((row: Row<DataTableFeatures, TData>) => boolean);
    /**
     * Accessible name of each row's checkbox or radio. A string names every
     * row's control; a function is called with each row and returns its
     * name. Screen readers announce it; it isn't shown. Set it in your
     * site's language. A string gives every row the same name, so prefer a
     * function that names the row. The default numbers the rows the table
     * shows from 1, top to bottom in the current sort, counting expanded
     * sub-rows.
     * @default "Select row N"
     */
    rowLabel?: RowLabel<TData>;
    /**
     * Accessible name of the header's checkbox, which selects every row, in
     * `checkbox` mode. Screen readers announce it; it isn't shown. Set it
     * in your site's language.
     * @default "Select all rows"
     */
    selectAllLabel?: string;
    /**
     * Accessible name of the header's reset button, which clears the
     * selection, in `radio` mode. Screen readers announce it; it isn't shown.
     * Set it in your site's language.
     * @default "Clear selection"
     */
    clearLabel?: string;
    /**
     * Visually hidden text that heads the selection column, in either mode.
     * Screen readers announce it as the column's header; it isn't shown. Set
     * it in your site's language.
     * @default "Select"
     */
    columnLabel?: string;
    /**
     * Form field name of the row radios, in `radio` mode; `checkbox` mode
     * ignores it. Inside a `<form>`, the selected row is submitted as
     * `<name>=<row id>`. Nothing is submitted while no row is selected, or
     * once the selected row can't be selected. Make it unique within its
     * form: tables that share a name share one radio group. An empty name
     * takes the default.
     * @default a name generated for each table
     */
    name?: string;
  };
  pin?: {
    left?: string[];
    right?: string[];
  };
  nest?: {
    id_by: keyof TData;
    /**
     * Accessible name of each `Cell.Expand` toggle, which shows or hides a
     * row's sub-rows. A string names every toggle; a function is called with
     * each row and returns its name. The toggle's `aria-expanded` says
     * whether the row is expanded, so the name stays the same. Screen
     * readers announce it; it isn't shown. Set it in your site's language.
     * @default "expand row"
     */
    expandLabel?: RowLabel<TData>;
  };
  emptyState?: ReactNode;
}

// Table sets `--table-pin-<side>-release` to `auto` while a side's pinned
// columns leave too little room for the others (ADR-0022). Each cell then has
// `auto` for its offset (`getPinnedOffset`), so it doesn't stick, for its
// `z-index`, so it passes under a side still pinned, and for its edge
// shadow's width, which leaves nothing to draw.
const pin_cva = cva(["bg-bg-white"], {
  variants: {
    pin_direction: {
      left: "sticky z-[var(--table-pin-left-release,10)]",
      right: "sticky z-[var(--table-pin-right-release,10)] pl-2",
      false: "",
    },
    pin_last: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      pin_direction: ["left"],
      pin_last: true,
      className:
        "before:right-0 before:border-none before:bottom-0 before:pointer-events-none before:absolute before:w-[var(--table-pin-left-release,4px)] before:bg-transparent before:h-full before:py-0 before:shadow-[inset_3px_0_8px_-8px]",
    },
    {
      pin_direction: ["right"],
      pin_last: true,
      className:
        "before:left-0 before:border-none before:bottom-0 before:pointer-events-none before:absolute before:w-[var(--table-pin-right-release,4px)] before:bg-transparent before:h-full before:py-0 before:shadow-[inset_-3px_0_8px_-8px]",
    },
  ],
});

const th_cva = cva(
  [
    "group transition",
    "data-[expanded=true]:border-otl-primary-300 data-[sorted=true]:border-otl-primary-300",
  ],
  {
    variants: {
      expandable: {
        true: "hover:border-otl-primary-300",
      },
      sortable: {
        true: "hover:border-otl-primary-300",
      },
    },
  },
);

// A cell wraps at every width. A widenable column's cell carries
// `data-expanded`: while it's widened, its text stays on one line from `md:`
// up, and while it's collapsed, its text truncates at every width, capped at
// 230px.
const cell_cva = cva([
  "whitespace-normal break-words",
  "md:data-[expanded=true]:whitespace-nowrap",
  "data-[expanded=false]:truncate data-[expanded=false]:max-w-[230px]",
]);

interface DataTableContextProps {
  /**
   * The rendering components don't depend on the row type, and TanStack's
   * table and row types are invariant in it, so the context holds the table
   * and DataTable's props untyped.
   */
  table: ReactTable<DataTableFeatures, any> | null;
  /**
   * Each widenable column, a leaf column with `meta.expandable`, by its id,
   * mapped to whether it is widened. No other column has an entry.
   */
  expandableColumns: Record<string, boolean>;
  toggleColumnWidth: (columnId: string) => void;
  loading?: DataTableProps<any>["loading"];
  emptyState?: DataTableProps<any>["emptyState"];
  /** The reserved columns and cells take their labels from these */
  selection?: DataTableProps<any>["selection"];
  nest?: DataTableProps<any>["nest"];
  /**
   * An id from `useId()`, unique to this table on the page. The radio
   * column's group is named after it unless `selection.name` names it.
   */
  tableId?: string;
}

const DataTableContext = sharedContext<DataTableContextProps>(
  "DataTableContext",
  {
    table: null,
    expandableColumns: {},
    toggleColumnWidth: () => {},
  },
);

interface DataTableProviderProps<
  TData extends Record<string, any>,
> extends DataTableProps<TData> {
  children: ReactNode;
}
const DataTableProvider = <TData extends Record<string, any>>({
  children,
  className,
  // They name the `<table>` and nothing in the context reads them, so they
  // go to Table alone
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: DataTableProviderProps<TData>) => {
  const { columns, data, selection, pin, nest } = props;
  const tableId = useId();
  // The user's widen presses: whether each column they pressed is widened,
  // by its id
  const [widened, setWidened] = useState<Record<string, boolean>>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [expandedSelection, setExpandedSelection] = useState<ExpandedState>({});

  const toggleColumnWidth = (columnId: string) => {
    setWidened((prev) => ({
      ...prev,
      [columnId]: prev[columnId] !== true,
    }));
  };

  const _columns = useMemo(() => {
    switch (selection?.mode) {
      case "checkbox":
        return [Column.Checkbox<TData>(), ...columns];
      case "radio":
        return [Column.Radio<TData>(), ...columns];
      default:
        return columns;
    }
  }, [columns, selection?.mode]);

  const table = useTable<DataTableFeatures, TData>({
    features: dataTableFeatures,
    data,
    columns: _columns,
    state: {
      expanded: expandedSelection,
      rowSelection: rowSelection,
      columnPinning: {
        start: pin?.left ?? [],
        end: pin?.right ?? [],
      },
    },
    enableRowSelection: selection?.enableRowSelection,
    enableSubRowSelection: selection?.enableSubRowSelection,
    enableMultiRowSelection: selection?.mode === "checkbox",
    enableRowRangeSelection: false,
    getRowId: selection?.id_by
      ? (row) => row[selection.id_by] as string
      : undefined,
    getSubRows: nest ? (row) => row[nest.id_by] : undefined,
    onExpandedChange: setExpandedSelection,
    onRowSelectionChange: setRowSelection,
    debugTable: false,
    debugHeaders: false,
  });

  // A column is widenable when it's a leaf column with `meta.expandable`,
  // however it's defined: with an `id`, with `accessorKey` alone, inside a
  // grouped header, or added after mount. So they're worked out on every
  // render, keyed by the id TanStack resolves, and each maps to whether it's
  // widened. The map has no prototype, so no column, such as one with the id
  // `toString`, reads a value it doesn't have.
  const expandableColumns: Record<string, boolean> = Object.create(null);
  for (const column of table.getAllLeafColumns()) {
    if (column.columnDef.meta?.expandable)
      expandableColumns[column.id] = widened[column.id] === true;
  }

  useEffect(() => {
    if (!selection) return;
    selection?.onSelectionChange?.(Object.keys(rowSelection));
  }, [rowSelection]);

  return (
    <DataTableContext.Provider
      value={{
        table: table as ReactTable<DataTableFeatures, any>,
        expandableColumns,
        toggleColumnWidth,
        ...(props as DataTableProps<any>),
        tableId,
      }}
    >
      <Table
        className={className}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        style={{
          width: props.pin ? table.getTotalSize() : undefined,
        }}
      >
        {children}
      </Table>
    </DataTableContext.Provider>
  );
};

const DataTableHeader: FunctionComponent = () => {
  const { table } = useContext(DataTableContext);

  if (!table) return null;

  return (
    <TableHeader>
      {getHeaderRows(table, "header").map((row) => {
        return (
          <TableRow key={row.id}>
            {row.cells.map(({ header, side, controlsElsewhere }) => (
              <DataTableHead
                key={header.id}
                header={header}
                side={side}
                controlsElsewhere={controlsElsewhere}
              />
            ))}
          </TableRow>
        );
      })}
    </TableHeader>
  );
};

// Layout effects don't run on the server, and React 18 warns there, so the
// server gets useEffect
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The text an element renders, its runs of whitespace collapsed */
const renderedText = (element: HTMLElement | null) =>
  element?.textContent?.replace(/\s+/g, " ").trim() ?? "";

const DataTableHead: FunctionComponent<HeaderCell> = ({
  header,
  side,
  controlsElsewhere,
}) => {
  const { expandableColumns, toggleColumnWidth, selection } =
    useContext(DataTableContext);
  // A part of a group that pinning splits repeats the group's label alone
  // unless it's the part that holds the group's controls, so they render once
  const { tooltip, tooltipLabel, sortable, sortLabel, widenLabel } =
    (!controlsElsewhere && header.column.columnDef.meta) || {};
  // Only a widenable column's header has a widen button. A leaf header's id
  // is its column's; a group or placeholder header's id is its own, so it
  // reads nothing, even where its column shares an id with a leaf.
  const widenable = !controlsElsewhere && header.id in expandableColumns;

  // A selection column is headed by its visually hidden label, and any other
  // by the text its header renders. The header is named by that text alone,
  // so its name leaves out the names of the buttons and tooltip trigger
  // inside it.
  const isSelection =
    header.column.columnDef.id == "_checkbox" ||
    header.column.columnDef.id == "_radio";
  const labelId = useId();

  // The text the header renders names its buttons. A header can be a string,
  // a function or TanStack's default, so the text is read once it renders.
  const textRef = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState("");
  useBeforePaint(() => setText(renderedText(textRef.current)));

  const direction =
    !header.isPlaceholder && !controlsElsewhere && header.column.getIsSorted();
  // Only the primary sort column, the first in the sorting state, has
  // `aria-sort`, so a Shift+click multi-sort doesn't give it to the others
  const sorted = header.column.getSortIndex() === 0 && direction;

  return (
    <TableHead
      colSpan={header.colSpan}
      aria-labelledby={
        isSelection || !header.isPlaceholder ? labelId : undefined
      }
      aria-sort={
        sorted ? (sorted === "desc" ? "descending" : "ascending") : undefined
      }
      data-expanded={expandableColumns[header.id]}
      // Every sorted column keeps its underline, not only the primary one
      data-sorted={direction ? true : undefined}
      data-pinned={side}
      className={clx(
        th_cva({ expandable: widenable, sortable }),
        pin_cva({
          pin_direction: side,
          pin_last: getIsLastPinnedHeader(header, side),
        }),
        header.column.columnDef.meta?.className?.header,
      )}
      style={getHeaderPinningStyles(header, side)}
    >
      <span className="sr-only" id={isSelection ? labelId : undefined}>
        {isSelection && (selection?.columnLabel ?? "Select")}
      </span>
      {header.isPlaceholder ? null : (
        <div className="flex w-full items-center justify-between gap-2 whitespace-nowrap">
          <span ref={textRef} id={isSelection ? undefined : labelId}>
            {flexRender(header.column.columnDef.header, header.getContext())}
            {/* A header that renders no text would be named by its buttons:
                Chromium names a header from its content when aria-labelledby
                gives it an empty name, and only a no-break space stops that */}
            {!isSelection && !text && (
              <span className="sr-only">{"\u00a0"}</span>
            )}
          </span>

          <div className="flex justify-end gap-1">
            {/* Widen */}
            {widenable && (
              <Button
                type="button"
                size="small"
                variant={"primary-outline"}
                onClick={() => toggleColumnWidth(header.id)}
                className="px-1 py-0"
                data-expanded={expandableColumns[header.id]}
                aria-label={
                  widenLabel ?? (text ? `Widen ${text}` : "Widen column")
                }
                aria-pressed={Boolean(expandableColumns[header.id])}
              >
                {expandableColumns[header.id] ? (
                  <ColumnCollapseIcon
                    aria-hidden
                    className="text-txt-primary size-4"
                  />
                ) : (
                  <ColumnExpandIcon
                    aria-hidden
                    className="text-txt-primary size-4"
                  />
                )}
              </Button>
            )}

            {/* Sortable, if TanStack can sort it: a column without an
                accessor can't sort */}
            {sortable && header.column.getCanSort() && (
              <Button
                type="button"
                size="small"
                variant={"primary-outline"}
                onClick={header.column.getToggleSortingHandler()}
                className="px-1 py-0"
                data-sorted={Boolean(header.column.getIsSorted())}
                aria-label={
                  sortLabel ?? (text ? `Sort by ${text}` : "Sort column")
                }
              >
                {{
                  desc: <FilterDescIcon aria-hidden className="size-4" />,
                  asc: <FilterAscIcon aria-hidden className="size-4" />,
                }[header.column.getIsSorted() as string] ?? (
                  <FilterIcon aria-hidden className="size-4" />
                )}
              </Button>
            )}

            {/* Tooltip */}
            {tooltip && (
              <TableTooltip aria-label={tooltipLabel}>{tooltip}</TableTooltip>
            )}
          </div>
        </div>
      )}
    </TableHead>
  );
};

const DataTableBody: FunctionComponent = () => {
  const { table, expandableColumns, loading, emptyState } =
    useContext(DataTableContext);

  if (!table)
    throw new Error("Table instance failed to initialize. Please check");

  return (
    <TableBody>
      {loading ? (
        Array.from({ length: 5 }).map((_, index) => (
          <TableRow key={index}>
            {table.getAllLeafColumns().map((column) => (
              <TableCell key={column.id} className="py-3">
                <TableSkeleton />
              </TableCell>
            ))}
          </TableRow>
        ))
      ) : table?.getRowModel()?.rows?.length > 0 ? (
        table.getRowModel().rows.map((row) => {
          return (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => {
                return (
                  <TableCell
                    key={cell.id}
                    data-expanded={expandableColumns[cell.column.id]}
                    data-pinned={getPinnedSide(cell.column)}
                    className={clx(
                      cell_cva(),
                      pin_cva({
                        pin_direction: getPinnedSide(cell.column),
                        pin_last: cell.column.getIsLastColumn(
                          cell.column.getIsPinned(),
                        ),
                      }),
                      cell.column.columnDef.meta?.className?.cell,
                    )}
                    style={{ ...getCommonPinningStyles(cell.column) }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                );
              })}
            </TableRow>
          );
        })
      ) : (
        <TableRow>
          <TableEmpty colSpan={table.getAllLeafColumns().length}>
            {emptyState || "No data available"}
          </TableEmpty>
        </TableRow>
      )}
    </TableBody>
  );
};

const DataTableFooter: FunctionComponent = () => {
  const { table, expandableColumns } = useContext(DataTableContext);

  if (!table) return null;

  const footers = table
    .getFooterGroups()
    .map((group) =>
      group.headers.map((header) => header.column.columnDef.footer),
    )
    .flat()
    .filter(Boolean);

  if (footers.length === 0) return;

  return (
    <TableFooter>
      {getHeaderRows(table, "footer").map((row) => (
        <TableRow key={row.id}>
          {row.cells.map(({ header, side }) => (
            <TableCell
              key={header.id}
              colSpan={header.colSpan}
              // By the header's own id, as its header cell reads it, so a
              // group or placeholder footer never reads a leaf's
              data-expanded={expandableColumns[header.id]}
              data-pinned={side}
              className={clx(
                cell_cva(),
                pin_cva({
                  pin_direction: side,
                  pin_last: getIsLastPinnedHeader(header, side),
                }),
                header.column.columnDef.meta?.className?.cell,
              )}
              style={getHeaderPinningStyles(header, side)}
            >
              {header.isPlaceholder
                ? null
                : flexRender(
                    header.column.columnDef.footer,
                    header.getContext(),
                  )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableFooter>
  );
};

const CheckboxColumn = <TData extends Record<string, any>>() => {
  const columnHelper = createColumnHelper<DataTableFeatures, TData>();
  return columnHelper.display({
    id: "_checkbox",
    size: 46,
    header: function SelectAllCheckbox({ table }) {
      const { selection } = useContext(DataTableContext);
      return (
        <Checkbox
          key="checkbox-all"
          checked={
            table.getIsAllRowsSelected() ||
            (table.getIsSomeRowsSelected() && "indeterminate")
          }
          aria-label={selection?.selectAllLabel ?? "Select all rows"}
          onClick={table.getToggleAllRowsSelectedHandler()}
        />
      );
    },
    cell: function RowCheckbox(context) {
      const { row } = context;
      const { selection } = useContext(DataTableContext);
      return (
        <Checkbox
          key={`checkbox-${row.id}`}
          checked={row.getIsSelected()}
          value={row.id}
          disabled={!row.getCanSelect()}
          aria-label={getSelectRowLabel(context, selection)}
          onClick={row.getToggleSelectedHandler()}
        />
      );
    },
  });
};

const RadioColumn = <TData extends Record<string, any>>() => {
  const columnHelper = createColumnHelper<DataTableFeatures, TData>();
  return columnHelper.display({
    id: "_radio",
    size: 46,
    header: function ClearSelectionButton({ table }) {
      const { selection } = useContext(DataTableContext);
      return (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="small"
            variant="default-ghost"
            onClick={(event) => {
              const button = event.currentTarget;
              table.resetRowSelection(false);
              // With no selection the button is hidden, so focus moves on,
              // such as to the first row's radio (ADR-0019)
              if (button.ownerDocument.activeElement === button)
                moveFocusPast(button);
            }}
            className="invisible px-1 py-0 transition data-[selected=true]:visible"
            data-selected={table.getIsSomeRowsSelected()}
            aria-label={selection?.clearLabel ?? "Clear selection"}
          >
            <ReloadIcon
              aria-hidden="true"
              className="text-txt-black-500 size-4 rotate-45"
            />
          </Button>
        </div>
      );
    },
    cell: function RowRadio(context) {
      const { row } = context;
      const { selection, tableId } = useContext(DataTableContext);
      // One radio group per table, which a form submits as `name=<row id>`
      const name = selection?.name || tableId;
      const disabled = !row.getCanSelect();

      // When a group's checked radio becomes disabled, Chromium doesn't
      // notice, and no radio in the group is a Tab stop until the radio
      // rejoins its group. Setting its name again rejoins it. React 19 sets
      // the name on every update; React 18 doesn't.
      const radioRef = useRef<HTMLInputElement>(null);
      useBeforePaint(() => {
        if (radioRef.current && name) radioRef.current.name = name;
      }, [disabled, name]);

      return (
        <div
          className={clx(
            // As Radio's border, unchecked: 3:1 or more against the page, and
            // fainter when disabled (#520)
            "shadow-button hover:border-bg-black-700 border-bg-black-500 flex aspect-square size-4 items-center justify-center rounded-full border",
            "has-[:disabled:not(:checked)]:border-otl-gray-200 has-[:disabled:not(:checked)]:hover:border-otl-gray-300",
            // The wrapper can't match :focus-visible itself, so it rings while
            // its input does
            "has-[:focus-visible]:ring-fr-primary has-[:focus-visible]:ring-3",
            // As Radio: checked, it's primary-600, faded when disabled;
            // unchecked, its input is bg-washed when disabled. The transparent
            // borders, here and on the dot, show under forced colours, in
            // GrayText when disabled (#334)
            "has-[:checked]:bg-primary-600 has-[:checked]:border-transparent has-[:disabled]:text-[color:GrayText] has-[:disabled]:has-[:checked]:opacity-30",
            // Checked, it's filled, so the ring is 2px, outside a 2px fr-gap
            // band that separates it from the fill
            "has-[:checked:focus-visible]:ring-offset-fr-gap has-[:checked:focus-visible]:ring-2 has-[:checked:focus-visible]:ring-offset-2",
          )}
        >
          <input
            ref={radioRef}
            type="radio"
            name={name}
            aria-label={getSelectRowLabel(context, selection)}
            value={row.id}
            checked={row.getIsSelected()}
            disabled={disabled}
            onChange={row.getToggleSelectedHandler()}
            className={clx(
              "disabled:not-checked:bg-bg-washed relative h-full w-full rounded-full focus-visible:outline-hidden disabled:cursor-not-allowed",
              "checked:before:bg-bg-white appearance-none before:absolute before:top-[4px] before:left-[4px] before:size-[6px] before:rounded-full before:border-transparent checked:before:border-[3px]",
            )}
          />
        </div>
      );
    },
  });
};

/**
 * The accessible name `label` gives the control in a row's cell: the string,
 * or what the function returns for the row. Without a label, the control
 * takes `fallback`.
 */
const getRowLabel = (
  { row }: CellContext<DataTableFeatures, any, unknown>,
  label: RowLabel<any> | undefined,
  fallback: string,
) => (typeof label === "function" ? label(row) : (label ?? fallback));

/**
 * The accessible name of a row's checkbox or radio: `selection.rowLabel`, or
 * "Select row N". N is the row's 1-based position among the rows the body
 * renders, so expanded sub-rows count and N follows the current sort.
 */
const getSelectRowLabel = (
  context: CellContext<DataTableFeatures, any, unknown>,
  selection: DataTableProps<any>["selection"],
) => {
  const { row, table } = context;
  const position = table.getRowModel().rows.indexOf(row) + 1;
  return getRowLabel(context, selection?.rowLabel, `Select row ${position}`);
};

const ExpandCell = <TData extends Record<string, any>>(
  context: CellContext<DataTableFeatures, TData, unknown>,
  cell?: ReactNode,
) => {
  const { row, getValue } = context;
  const { nest } = useContext(DataTableContext);
  const useDefault = !cell || JSON.stringify(cell) === JSON.stringify({});
  return (
    <div
      className="flex gap-1"
      style={{ paddingLeft: `calc(${row.depth}rem + 4px)` }}
    >
      {row.getCanExpand() && (
        <Button
          type="button"
          size="small"
          variant="default-ghost"
          onClick={row.getToggleExpandedHandler()}
          data-expanded={row.getIsExpanded()}
          aria-label={getRowLabel(context, nest?.expandLabel, "expand row")}
          aria-expanded={row.getIsExpanded()}
        >
          <ButtonIcon
            data-expanded={row.getIsExpanded()}
            className="transform transition-transform data-[expanded=true]:rotate-90"
          >
            <ChevronRightIcon aria-hidden="true" />
          </ButtonIcon>
        </Button>
      )}
      {useDefault ? (getValue() as string) : cell}
    </div>
  );
};

/**
 * The side a column or header cell sticks to, or `false` where it scrolls.
 * DataTable's `pin.left` columns are TanStack's `start` region and
 * `pin.right` columns its `end` region.
 */
type PinnedSide = "left" | "right" | false;

/**
 * The side a leaf column is pinned to. A group column is `start` in TanStack
 * when any of its leaves is, so a header cell takes its side from its region
 * instead (#296).
 */
const getPinnedSide = <TData extends Record<string, any>>(
  column: Column<DataTableFeatures, TData>,
): PinnedSide => {
  const position = column.getIsPinned();
  if (position === "start") return "left";
  if (position === "end") return "right";
  return false;
};

/**
 * A pinned column's offset on its side (#288). Table measures the widths its
 * pinned header cells render, which the table's automatic layout can make
 * wider or narrower than their TanStack sizes, and sets the offset each cell
 * sticks at on its scroll wrapper as `--table-pin-<side>-<n>`: `n` counts that
 * side's sticky cells in its header's last row from the outer edge. Those
 * cells are DataTable's pinned leaf columns, in the order
 * `getPinnedVisibleLeafColumns` gives. Until Table has measured them, on the
 * server and before hydration, the offset falls back to the sum of TanStack's
 * sizes. A pinned group header cell isn't in the last row: it reads its first
 * or last leaf's offset (`getHeaderPinningStyles`). While Table releases the
 * side, the offset is `auto` (`pin_cva`).
 */
const getPinnedOffset = <TData extends Record<string, any>>(
  column: Column<DataTableFeatures, TData>,
  position: "start" | "end",
) => {
  const released = (offset: string) =>
    `var(--table-pin-${position === "start" ? "left" : "right"}-release, ${offset})`;
  const fallback = `${position === "start" ? column.getStart("start") : column.getAfter("end")}px`;
  const leaves = column.table.getPinnedVisibleLeafColumns(position);
  const index = leaves.findIndex((leaf) => leaf.id === column.id);
  if (index < 0) return released(fallback);
  const [side, n] =
    position === "start"
      ? ["left", index]
      : ["right", leaves.length - 1 - index];
  return released(`var(--table-pin-${side}-${n}, ${fallback})`);
};

const getCommonPinningStyles = <TData extends Record<string, any>>(
  column: Column<DataTableFeatures, TData>,
): CSSProperties => {
  const isPinned = column.getIsPinned();
  return {
    left: isPinned === "start" ? getPinnedOffset(column, "start") : undefined,
    right: isPinned === "end" ? getPinnedOffset(column, "end") : undefined,
    width: isPinned ? column.getSize() : undefined,
  };
};

/** A header or footer row's cell, as DataTable renders it */
interface HeaderCell {
  header: Header<DataTableFeatures, any, unknown>;
  /** The side it sticks to: its pinned region's */
  side: PinnedSide;
  /**
   * Whether it's a part of a group that pinning splits, and another part of
   * the group renders the group's controls (its tooltip trigger, sort and
   * widen buttons): the first pinned part, or the first part if none is
   * pinned, wherever it sits in the row. Every part shows the group's label.
   */
  controlsElsewhere?: boolean;
}

/**
 * The header's or the footer's rows, top to bottom, and their cells (#296).
 * With nothing pinned, they are TanStack's header or footer groups. With
 * anything pinned, each row is that row of the start, center and end
 * regions' groups, in that order. So a group whose leaves are in more than
 * one region splits into one part per region, and each part spans only its
 * own region's leaves and sticks with them. A group's controls render in its
 * first pinned part, or its first part if none is pinned.
 */
const getHeaderRows = (
  table: ReactTable<DataTableFeatures, any>,
  section: "header" | "footer",
): { id: string; cells: HeaderCell[] }[] => {
  if (!table.getIsSomeColumnsPinned()) {
    const groups =
      section === "header" ? table.getHeaderGroups() : table.getFooterGroups();
    return groups.map((group) => ({
      id: group.id,
      cells: group.headers.map((header) => ({ header, side: false })),
    }));
  }
  type Region = [HeaderGroup<DataTableFeatures, any>[], PinnedSide];
  const regions: [start: Region, center: Region, end: Region] =
    section === "header"
      ? [
          [table.getStartHeaderGroups(), "left"],
          [table.getCenterHeaderGroups(), false],
          [table.getEndHeaderGroups(), "right"],
        ]
      : [
          [table.getStartFooterGroups(), "left"],
          [table.getCenterFooterGroups(), false],
          [table.getEndFooterGroups(), "right"],
        ];
  // Every region has a row for each level of the header, empty where it has
  // no columns
  const [, [centerGroups]] = regions;
  return centerGroups.map((group, index) => {
    const cells = regions.flatMap(([groups, side]) =>
      (groups[index]?.headers ?? []).map((header): HeaderCell => ({
        header,
        side,
      })),
    );
    // The part of each group that renders its controls, by its group column
    const owners = new Map<unknown, HeaderCell>();
    for (const cell of cells) {
      if (cell.header.isPlaceholder || !cell.header.subHeaders.length) continue;
      const owner = owners.get(cell.header.column);
      if (!owner || (!owner.side && cell.side))
        owners.set(cell.header.column, cell);
    }
    return {
      id: group.id,
      cells: cells.map((cell) => ({
        ...cell,
        controlsElsewhere:
          owners.has(cell.header.column) &&
          owners.get(cell.header.column) !== cell,
      })),
    };
  });
};

/** A header's visible leaf columns, left to right, through its sub-headers */
const getHeaderLeafColumns = (
  header: Header<DataTableFeatures, any, unknown>,
): Column<DataTableFeatures, any>[] =>
  header.subHeaders.length
    ? header.subHeaders.flatMap(getHeaderLeafColumns)
    : [header.column];

/**
 * A header or footer cell's pinning styles. A left-pinned cell sticks at its
 * first leaf's offset and a right-pinned one at its last leaf's, the offsets
 * those leaves' own cells stick at. It's as wide as its leaves' sizes.
 */
const getHeaderPinningStyles = (
  header: Header<DataTableFeatures, any, unknown>,
  side: PinnedSide,
): CSSProperties => {
  if (!side) return {};
  const leaves = getHeaderLeafColumns(header);
  const leaf = side === "left" ? leaves[0] : leaves[leaves.length - 1];
  return leaf
    ? { ...getCommonPinningStyles(leaf), width: header.getSize() }
    : {};
};

/**
 * Whether a pinned header or footer cell draws its side's edge shadow: it does
 * when it's over that side's last pinned leaf, as that leaf's own cell does
 */
const getIsLastPinnedHeader = (
  header: Header<DataTableFeatures, any, unknown>,
  side: PinnedSide,
) => {
  if (!side) return false;
  const leaves = getHeaderLeafColumns(header);
  return (
    leaves[leaves.length - 1]?.getIsLastColumn(
      side === "left" ? "start" : "end",
    ) ?? false
  );
};

/**
 * Reserved columns for DataTable
 */
const Column = {
  Checkbox: CheckboxColumn,
  Radio: RadioColumn,
};

/**
 * Reserved cells for DataTable
 */
const Cell = {
  Expand: ExpandCell,
};

const DataTable = <TData extends Record<string, any>>(
  props: DataTableProps<TData>,
) => {
  return (
    <DataTableProvider<TData> {...props}>
      <DataTableHeader />
      <DataTableBody />
      <DataTableFooter />
    </DataTableProvider>
  );
};
DataTable.displayName = "DataTable";

export { DataTable, Cell, type ColumnDef, type DataTableFeatures };
