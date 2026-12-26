import {
  addDays,
  addMonths,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  endOfYear,
  format,
  FormatOptions,
  getDaysInMonth,
  isAfter,
  isDate,
  isSameDay,
  Locale,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "date-fns";
import {
  Dispatch,
  FC,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  dateMatchModifiers,
  DateRange,
  DayPicker,
  DayPickerProps,
  isDateAfterType,
  isDateBeforeType,
  isDateInterval,
  isDateRange,
  isDayOfWeekType,
  Matcher,
  useDayPicker,
} from "react-day-picker";
import { ChevronLeftIcon } from "../icons/chevron-left";
import { ChevronRightIcon } from "../icons/chevron-right";
import { clx } from "../utils";
import { keptDisabledLook, useFocused } from "../utils/kept-disabled";
import { sharedContext } from "../utils/registry";
import {
  Button,
  button_cva as buttonVariants,
  type ButtonProps,
} from "./button";

type CalendarProps = DayPickerProps & {
  maxYear?: number;
  minYear?: number;
  yearOrder?: "asc" | "desc";
  daterange?: "from" | "to";
  /**
   * Accessible name of the month view's previous button, which goes back a
   * year. Screen readers announce it; it isn't shown. Set it in your site's
   * language.
   * @default "Go to the Previous Year"
   */
  previousYearLabel?: string;
  /**
   * Accessible name of the month view's next button, which goes forward a
   * year. Screen readers announce it; it isn't shown. Set it in your site's
   * language.
   * @default "Go to the Next Year"
   */
  nextYearLabel?: string;
};

type View = "day" | "month" | "year";

// A month or year view's cell: the month's index, or the year
type ActiveCell = { view: "month" | "year"; value: number };

// A cell of the month or year view's grid. The tab stop and the rows both
// read one list of them, so they can't disagree.
type GridCell = {
  // The month's index, or the year
  value: number;
  // The date a pick of this cell gives
  date: Date;
  disabled: boolean;
  // The month or year shown, which the cell's fill marks
  filled: boolean;
  // The picker's value's month or year, which `aria-selected` marks
  isValue: boolean;
};

// What Calendar's custom components read from it. They're defined once, at
// module scope, so each keeps its component type across renders and React
// keeps their buttons' DOM nodes, and with them focus (#286). Calendar's
// state reaches them through this context, not through closures.
type CalendarState = {
  view: View;
  // Switches to `view`, and has MonthGrid focus the new view's current
  // button once it renders: the switch removes the button that was pressed
  switchView: (view: View) => void;
  // The month or year view's cell the arrow keys last moved to, which is
  // that view's tab stop. Cleared whenever the view changes.
  activeCell: ActiveCell | null;
  setActiveCell: Dispatch<SetStateAction<ActiveCell | null>>;
  month: Date;
  setMonth: Dispatch<SetStateAction<Date>>;
  // The month view's year: always the year of `month`, so a key that moves
  // `month` into another year moves the month view with it (#300)
  year: number;
  yearRows: number[][];
  minYear: number;
  maxYear: number;
  nextYearLabel: string;
  previousYearLabel: string;
  formatDate: (
    date: Date,
    formatStr: string,
    options?: FormatOptions,
  ) => string;
  // The props Calendar was given, before its defaults, with the days outside
  // `minYear` and `maxYear` added to `disabled`
  calendarProps: CalendarProps;
  // Set by `switchView`, and cleared by MonthGrid once it has moved focus.
  // Typed by hand: React 18's and 19's types name a mutable ref differently.
  pendingViewFocus: { current: boolean };
  // The caption, whose month toggle takes focus when the new view has no
  // button to take it: the day view of a Calendar with no `mode`
  captionRef: { current: HTMLSpanElement | null };
};

// Shared through the registry, as every context is. A Calendar's components
// read only the value that same Calendar provides, so a copy of the library
// never reads another copy's value, whatever its shape. CONTRIBUTING.md
// ("Contexts") records it as exempt from the optional-fields rule.
const CalendarStateContext = sharedContext<CalendarState | null>(
  "CalendarStateContext",
  null,
);

function useCalendarState() {
  const state = useContext(CalendarStateContext);
  if (!state) throw new Error("Calendar's components render only in Calendar");
  return state;
}

// Calls the Calendar's `onSelect` with `date`, picked in the month or year
// view: as the day, or as the range's start or end, by `daterange`
function selectDate(
  props: CalendarProps,
  date: Date,
  e: ReactMouseEvent<HTMLButtonElement>,
) {
  if (props.mode !== undefined && props.onSelect) {
    if (props.mode === "single") props.onSelect(date, date, {}, e);
    if (props.mode === "range") {
      if (props.selected) {
        const { from, to } = props.selected;
        props.onSelect(
          props.daterange === "from" ? { from: date, to } : { from, to: date },
          date,
          {},
          e,
        );
      } else
        props.onSelect(
          props.daterange === "from"
            ? { from: date, to: undefined }
            : { from: undefined, to: date },
          date,
          {},
          e,
        );
    }
  }
}

// The previous (`by` -1) or next (`by` 1) button: it moves the day view by a
// month, and the month view by a year. The year view has neither.
function StepButton({
  by,
  className,
  ...props
}: Omit<ButtonProps, "ref"> & { by: 1 | -1 }) {
  const state = useCalendarState();
  const { view, month, setMonth, year, minYear, maxYear } = state;
  const { focused, handlers } = useFocused(props);
  if (view === "year") return <></>;

  const to = view === "day" ? addMonths(month, by).getFullYear() : year + by;
  const disabled = by > 0 ? to > maxYear : to < minYear;
  // The press that reaches the limit disables the button that has focus. It
  // keeps focus as `aria-disabled` until focus moves on (#469, ADR-0019).
  const kept = disabled && focused;

  return (
    <Button
      // Outlined: react-day-picker passes the outline variant's classes as
      // `className`, which leaves the default primary-fill's band on focus
      variant="default-outline"
      {...props}
      {...handlers}
      {...(view === "month" && {
        "aria-label": by > 0 ? state.nextYearLabel : state.previousYearLabel,
      })}
      {...(kept && { "aria-disabled": true })}
      className={clx(className, kept && keptDisabledLook("default-outline"))}
      onClick={() => {
        if (disabled) return;
        if (view === "day") setMonth(addMonths(month, by));
        else moveYear(state, by);
      }}
      disabled={disabled && !kept}
    />
  );
}

const components: DayPickerProps["components"] = {
  Chevron(props) {
    if (props.orientation === "left") {
      return <ChevronLeftIcon {...props} aria-hidden="true" />;
    }
    return <ChevronRightIcon {...props} aria-hidden="true" />;
  },
  CaptionLabel(props) {
    const { view, switchView, month, formatDate, captionRef } =
      useCalendarState();

    const toggle = (monthOrYear: "month" | "year", formatStr: string) => (
      <Button
        variant={view === monthOrYear ? "unset" : "default-ghost"}
        className={clx(
          "px-1.5 py-1 text-base font-semibold",
          view === monthOrYear
            ? // Underlined under forced colours, as today is
              "text-txt-primary bg-bg-primary-50 ring-fr-primary focus-visible:ring-3 forced-colors:underline forced-colors:decoration-2 forced-colors:underline-offset-4"
            : "border-none",
        )}
        onClick={() => switchView(view === monthOrYear ? "day" : monthOrYear)}
      >
        {formatDate(month, formatStr)}
      </Button>
    );

    return (
      <span
        {...props}
        ref={captionRef}
        className="text-bg-black-400 relative flex w-fit select-none items-center gap-0.5"
      >
        {toggle("month", "LLLL")}/{toggle("year", "yyy")}
      </span>
    );
  },
  MonthGrid(tableProps) {
    const { labels } = useDayPicker();
    const state = useCalendarState();
    const {
      view,
      switchView,
      formatDate,
      calendarProps,
      pendingViewFocus,
      captionRef,
      activeCell,
      setActiveCell,
    } = state;

    // The open view's outer element: the day or month view's table, or the
    // year view's scroll box
    const gridRef = useRef<HTMLElement | null>(null);
    const setGrid = useCallback((element: HTMLElement | null) => {
      gridRef.current = element;
    }, []);
    const yearRef = useRef<HTMLButtonElement>(null);
    // Set by PageUp or PageDown in the month view, which change the year:
    // the cells' disabled states, and with them the tab stop, render after
    const pendingCellFocus = useRef(false);

    // The month or year view's cells, and the one in the tab order: the
    // cell the arrow keys last moved to in this view, else the filled one if
    // it's enabled, else the first enabled one. With none enabled, the grid
    // has no tab stop.
    const cells = view === "day" ? [] : gridCells(view, state);
    const tabStop = gridTabStop(
      cells,
      activeCell?.view === view ? activeCell.value : null,
    );

    useEffect(() => {
      if (view === "year")
        yearRef.current?.scrollIntoView({
          block: "center",
        });

      // A pick or a caption toggle switched the view and removed the button
      // that had focus. Focus the new view's current button: in the day view
      // react-day-picker's tab stop, which focusing also makes its focused
      // day; in the month and year views their tab stop, the shown month or
      // year if it is enabled, else the first enabled one. With no such
      // button, the caption's month toggle.
      if (!pendingViewFocus.current) return;
      pendingViewFocus.current = false;
      tabStopOrToggle(gridRef.current, captionRef.current)?.focus();
    }, [view, pendingViewFocus, captionRef]);

    useEffect(() => {
      if (!pendingCellFocus.current) return;
      pendingCellFocus.current = false;
      focusCell(tabStopOrToggle(gridRef.current, captionRef.current));
    });

    // The arrow keys, Home, End, PageUp and PageDown in the month and year
    // views, as react-day-picker handles them in the day view. Enter and
    // Space press the focused button, and Escape is Calendar's.
    const onKeyDown = (event: ReactKeyboardEvent<HTMLTableElement>) => {
      if (view === "day" || event.altKey || event.metaKey || event.shiftKey)
        return;
      const buttons = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
      );
      const from = buttons.indexOf(event.target as HTMLButtonElement);
      const cell = cells[from];
      if (!cell) return;

      // In the month view, PageUp and PageDown go to the previous or next
      // year, as its previous and next buttons do, and keep the month
      if (
        view === "month" &&
        !event.ctrlKey &&
        (event.key === "PageUp" || event.key === "PageDown")
      ) {
        event.preventDefault();
        event.stopPropagation();
        if (moveYear(state, event.key === "PageUp" ? -1 : 1)) {
          setActiveCell({ view, value: cell.value });
          pendingCellFocus.current = true;
        }
        return;
      }

      const to = gridMove(
        cells,
        from,
        event.key,
        event.ctrlKey,
        calendarProps.dir === "rtl",
      );
      if (to === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      setActiveCell({ view, value: cells[to]!.value });
      if (to !== from) focusCell(buttons[to]);
    };

    // The cells in rows of three, the year view's short row last
    const rows = Array.from({ length: Math.ceil(cells.length / 3) }, (_, i) =>
      cells.slice(i * 3, i * 3 + 3),
    );

    return view === "day" ? (
      <table ref={setGrid} {...tableProps} />
    ) : view === "month" ? (
      <table
        ref={setGrid}
        role="grid"
        aria-label={labels.labelMonthDropdown()}
        className="table h-full"
        onKeyDown={onKeyDown}
      >
        <tbody>
          {rows.map((row, row_index) => (
            <tr key={row_index}>
              {row.map((cell, col_index) => (
                // `aria-selected` marks the value's month; the fill, the
                // month shown
                <td
                  key={col_index}
                  role="gridcell"
                  aria-selected={cell.isValue || undefined}
                >
                  <Button
                    data-selected={cell.filled}
                    variant={cell.filled ? "primary-fill" : "default-ghost"}
                    disabled={cell.disabled}
                    tabIndex={cell.value === tabStop ? 0 : -1}
                    // Lifted while focused, and boxed under forced colours
                    // only if filled, as a day is
                    className="h-full w-full justify-center focus:relative focus:z-10 disabled:data-[selected=false]:bg-transparent forced-colors:data-[selected=false]:not-hover:border-[Canvas]"
                    onClick={(e) => {
                      state.setMonth(cell.date);
                      switchView("day");
                      selectDate(calendarProps, cell.date, e);
                    }}
                  >
                    {formatDate(cell.date, "MMM")}
                  </Button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    ) : (
      // 4px of room on each side of the grid, so the scroll box
      // doesn't clip the rings of the years along its sides. The
      // negative margin keeps the grid where it was (#284).
      <div ref={setGrid} className="-mx-1 overflow-y-auto px-1">
        <table
          role="grid"
          aria-label={labels.labelYearDropdown()}
          className="w-full"
          onKeyDown={onKeyDown}
        >
          <tbody>
            {rows.map((row, row_index) => (
              <tr key={row_index}>
                {row.map((cell, col_index) => (
                  // `aria-selected` marks the value's year; the fill, the
                  // year shown
                  <td
                    key={col_index}
                    role="gridcell"
                    aria-selected={cell.isValue || undefined}
                  >
                    <Button
                      ref={cell.filled ? yearRef : null}
                      data-selected-date={cell.date}
                      data-selected={cell.filled}
                      variant={cell.filled ? "primary-fill" : "default-ghost"}
                      tabIndex={cell.value === tabStop ? 0 : -1}
                      // Lifted while focused, as a day is. The
                      // keyboard scrolls it 4px clear of the scroll
                      // box's top or bottom, room for the selected
                      // year's band and ring (#284). Boxed under forced
                      // colours only if filled.
                      className="h-full min-h-11 w-full scroll-my-1 justify-center focus:relative focus:z-10 disabled:data-[selected=false]:bg-transparent forced-colors:data-[selected=false]:not-hover:border-[Canvas]"
                      disabled={cell.disabled}
                      onClick={(e) => {
                        // A new Date, cut to the month's length:
                        // `month` can be the author's own Date
                        state.setMonth(
                          addYears(state.month, cell.value - state.year),
                        );
                        switchView("month");
                        selectDate(calendarProps, cell.date, e);
                      }}
                    >
                      {cell.value}
                    </Button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
  NextMonthButton(props) {
    return <StepButton {...props} by={1} />;
  },
  PreviousMonthButton(props) {
    return <StepButton {...props} by={-1} />;
  },
};

const Calendar: FC<CalendarProps> = ({
  minYear = 1900,
  maxYear = 2099,
  disabled,
  ...given
}) => {
  // The days outside `minYear` and `maxYear` are disabled, as the author's own
  // are, so that no view, key or press picks one (#373): the first and last
  // months' grids show days past the limits, and react-day-picker's keys know
  // no limit but `disabled`. Two matchers, because one with both `before` and
  // `after` means the days between them.
  const firstDay = clampedDate(minYear, 0, 1);
  const lastDay = clampedDate(maxYear, 11, 31);
  const calendarProps: CalendarProps = {
    ...given,
    disabled: [
      ...(Array.isArray(disabled) ? disabled : [disabled ?? false]),
      { before: firstDay },
      { after: lastDay },
    ],
  };
  const {
    className,
    classNames,
    locale,
    month: _month,
    modifiers,
    nextYearLabel = "Go to the Next Year",
    onDayFocus,
    previousYearLabel = "Go to the Previous Year",
    showOutsideDays = true,
    yearOrder = "asc",
    ...props
  } = calendarProps;

  const [view, setView] = useState<View>("day");

  // Opens on `month`, else today's, or the nearest month inside the limits
  const [month, setMonth] = useState<Date>(() => {
    const opening = _month ?? new Date();
    if (opening < firstDay) return firstDay;
    return opening.getFullYear() > maxYear ? lastDay : opening;
  });

  // The year the month view shows and steps through. It's the month state's
  // own, not a state of its own: react-day-picker moves the month state by
  // itself, through `onMonthChange`, when a key moves focus into another
  // month, and a separate year fell behind when that crossed a year (#300).
  const year = month.getFullYear();

  // The year view's years: `minYear` to `maxYear`, counting down for
  // `yearOrder="desc"`, in rows of three with the short row last
  const years = Array.from(
    { length: Math.max(0, maxYear - minYear + 1) },
    (_, i) => (yearOrder === "asc" ? minYear + i : maxYear - i),
  );
  const yearRows = Array.from(
    { length: Math.ceil(years.length / 3) },
    (_, row_index) => years.slice(row_index * 3, row_index * 3 + 3),
  );

  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);
  const pendingViewFocus = useRef(false);
  const switchView = (next: View) => {
    pendingViewFocus.current = true;
    setActiveCell(null);
    setView(next);
  };
  const captionRef = useRef<HTMLSpanElement>(null);

  // The day that last took focus, which Calendar makes the day grid's one
  // tab stop (#290). react-day-picker makes it the day that last lost focus
  // instead. A key into another month removes the focused day's button
  // without a blur React sees, and a click blurs the old day before the new
  // one takes focus, so the day with focus was left at tabIndex -1, and Tab
  // from it closed the popover. react-day-picker ranks the `focused`
  // modifier first when it picks the tab stop, so this day, passed as that
  // modifier, wins. A ref, so focusing a day doesn't render Calendar again:
  // react-day-picker renders itself on every day's focus, and reads it then.
  const focusedDay = useRef<Date | undefined>(undefined);

  // Escape in the month or year view goes back to the day view, and focuses
  // the caption toggle that opened the view, which keeps its DOM node. Radix
  // closes a popover or dialog from a capture listener on the document,
  // before any handler in the calendar, so this one listens on the window,
  // which comes first. It prevents the key's default, which Radix respects,
  // and doesn't stop it, so the page's own listeners still see it.
  useEffect(() => {
    if (view === "day") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const caption = captionRef.current;
      // The calendar's root, which carries `lang`
      const root = caption?.closest("[lang]");
      if (!caption || !root?.contains(event.target as Node)) return;
      event.preventDefault();
      const [monthToggle, yearToggle] = Array.from(
        caption.querySelectorAll("button"),
      );
      (view === "month" ? monthToggle : yearToggle)?.focus();
      setActiveCell(null);
      setView("day");
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [view]);

  const formatDate = (date: Date, formatStr: string, options?: FormatOptions) =>
    format(date, formatStr, {
      ...options,
      locale: locale as Locale,
    });

  return (
    <CalendarStateContext.Provider
      value={{
        view,
        switchView,
        activeCell,
        setActiveCell,
        month,
        setMonth,
        year,
        yearRows,
        minYear,
        maxYear,
        nextYearLabel,
        previousYearLabel,
        formatDate,
        calendarProps,
        pendingViewFocus,
        captionRef,
      }}
    >
      <DayPicker
        // react-day-picker's own locale names the calendar's controls, and sets
        // `lang` from its code. Its `enGB` and `ms` start the week on Monday, so
        // keep Sunday first.
        locale={locale}
        weekStartsOn={0}
        // react-day-picker renders previous and next before the caption, though
        // the `nav` class draws them to its right. "after" renders them after
        // it, so Tab and screen readers follow the screen: the month, the year,
        // previous, next, then the grid (#301).
        navLayout="after"
        showOutsideDays={showOutsideDays}
        month={month}
        onMonthChange={setMonth}
        // The year view has no previous or next button. Render no <nav>
        // there, so screen readers don't list an empty navigation landmark.
        hideNavigation={view === "year"}
        // `isolate` keeps a focused day, month or year's lift inside the
        // Calendar, so it doesn't paint over a page's sticky header
        className={clx(
          "pb-4.5 w-full p-3 isolate",
          view === "day" ? "sm:w-fit" : "h-[342px]",
          className,
        )}
        classNames={{
          months: "relative flex flex-col h-full",
          month: "flex flex-col h-full gap-y-1.5",
          month_caption: "",
          caption_label: "text-sm font-medium",
          nav: "absolute right-0 flex gap-2 items-center",
          button_previous: buttonVariants({
            variant: "default-outline",
            iconOnly: true,
            className: "size-8",
          }),
          button_next: buttonVariants({
            variant: "default-outline",
            iconOnly: true,
            className: "size-8",
          }),
          chevron: "size-4",
          month_grid: "w-full border-collapse space-y-1",
          weekdays: "",
          weekday: "text-txt-black-500 font-normal sm:w-10 text-body-xs py-2",
          week: "w-full mt-1.5",
          day: "aspect-square p-0",
          day_button: clx(
            buttonVariants({ variant: "default-ghost" }),
            "aspect-square h-full w-full font-normal justify-center disabled:bg-transparent",
            // Lifted while focused, by keyboard or not, so a later or filled
            // neighbour doesn't paint over its ring, or its forced-colours
            // outline (#283)
            "focus:relative focus:z-10",
            // A focused day that is disabled gets aria-disabled, not disabled, so it keeps focus
            "aria-disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:text-txt-black-disabled",
            "[.selected:not(.in-range)_&]:bg-primary-600 [.selected:not(.in-range)_&]:text-white",
            // The selected day and a range's ends are filled, so their ring is
            // 2px, outside a 2px fr-gap band that separates it from the fill
            "[.selected:not(.in-range)_&]:focus-visible:ring-2 [.selected:not(.in-range)_&]:focus-visible:ring-offset-2 [.selected:not(.in-range)_&]:focus-visible:ring-offset-fr-gap",
            "[.today:not(.selected)_&]:text-txt-primary",
            // Forced colours paint every fill as Canvas, and Button's
            // transparent border in the text colour, on every day. Paint that
            // border Canvas on days not picked, so only picked days are boxed,
            // and on the sides of a range's middle, so lines join its ends. A
            // transparent border can add a mark there, but not hide one that
            // is already drawn, hence `forced-colors:` (#355).
            "forced-colors:[td:not(.selected)>&]:not-hover:border-[Canvas]",
            "forced-colors:[.in-range_&]:rounded-none forced-colors:[.in-range_&]:not-hover:border-x-[Canvas]",
            // Forced colours underline today. Not a transparent underline in
            // every mode: Chromium paints one while a text selection spans it.
            "forced-colors:[.today_&]:underline forced-colors:[.today_&]:decoration-2 forced-colors:[.today_&]:underline-offset-4",
          ),
          selected: clx(
            "selected",
            props.mode === "single"
              ? "*:bg-primary-600 *:text-white hover:*:bg-primary-600 hover:*:text-white focus:*:bg-primary-600 focus:*:text-white"
              : "",
          ),
          today: "today",
          outside: "text-txt-black-900 opacity-50",
          disabled: "",
          range_start:
            "rounded-l-md bg-bg-primary-100 *:bg-primary-600 *:text-white hover:*:bg-primary-600 hover:*:text-white focus:*:bg-primary-600 focus:*:text-white",
          range_middle:
            "in-range bg-bg-primary-100 hover:*:bg-bg-primary-200 focus:*:bg-bg-primary-200",
          range_end:
            "rounded-r-md bg-bg-primary-100 *:bg-primary-600 *:text-white hover:*:bg-primary-600 hover:*:text-white focus:*:bg-primary-600 focus:*:text-white",
          hidden: "invisible",
          ...classNames,
        }}
        components={components}
        formatters={{
          formatWeekdayName: (date, options) =>
            formatDate(date, "ccc", options),
        }}
        {...props}
        // A caller's own `focused` modifier is replaced; its others still apply
        modifiers={{
          ...modifiers,
          focused: (date: Date) =>
            focusedDay.current !== undefined &&
            isSameDay(date, focusedDay.current),
        }}
        onDayFocus={(date, dayModifiers, event) => {
          focusedDay.current = date;
          onDayFocus?.(date, dayModifiers, event);
        }}
      />
    </CalendarStateContext.Provider>
  );
};
Calendar.displayName = "Calendar";

export { Calendar, focusDay };

function getSelectedDate(
  selected?: Date | Date[] | DateRange,
  daterange?: "from" | "to",
): Date {
  const date = new Date();
  if (selected === undefined) return date;
  if (isDate(selected)) return selected;
  if (isDateRange(selected)) {
    if (daterange === "from" && selected.from) return selected.from;
    if (daterange === "to" && selected.to) return selected.to;
    return date;
  }
  if (selected.length > 0 && selected[0]) return selected[0];
  return date;
}

// Day `day` of month `monthIndex` in `year`, at local midnight. A month
// shorter than `day` gives its last day, so the 31st in February gives the
// 28th or 29th rather than rolling into March. Years below 100 stay as they
// are, which `new Date(year, monthIndex, day)` would move into the 1900s.
// The time is reset on the day itself, last: where daylight-saving time
// starts at 00:00 on the 1st, a reset there would give every day 01:00.
function clampedDate(year: number, monthIndex: number, day: number): Date {
  const date = new Date(0);
  date.setFullYear(year, monthIndex, 1);
  date.setFullYear(year, monthIndex, Math.min(day, getDaysInMonth(date)));
  date.setHours(0, 0, 0, 0);
  return date;
}

/**
 * The day a month or year view's cell picks, and whether the cell is
 * enabled: whether its month, or for a year cell its year, has a day the day
 * grid enables (#293). It reads `disabled` as the day grid does, through
 * react-day-picker's `dateMatchModifiers`, so a view pick never stores a day
 * the day grid disables, and a view never disables a month or year that has
 * one it enables.
 *
 * The cell's own day is day `day` of month `monthIndex` in `year`, cut to the
 * month's length. When the day grid disables it, the cell picks the nearest
 * day in that month it enables, the earlier one on a tie, and a year cell
 * whose month has none the nearest in its year. With none, the cell is
 * disabled, and `date` is its own day.
 *
 * Each day is the day grid's own Date for it, so a view pick of a day stores
 * the Date a day pick of it does, and a function matcher sees that Date.
 * react-day-picker counts a month's days from the start of the week that
 * holds its 1st, so they keep that start's time of day: 00:00, or later where
 * the clocks moved forward at that midnight, such as 01:00 for every day of
 * April 2026's grid in Asia/Beirut.
 */
function viewDay(
  year: number,
  monthIndex: number,
  day: number,
  disabled: Matcher | Matcher[] | undefined,
  weekStartsOn: NonNullable<DayPickerProps["weekStartsOn"]>,
  within: Exclude<View, "day">,
): { date: Date; enabled: boolean } {
  const own = clampedDate(year, monthIndex, day);
  // The day grid's Date for the day `offset` days from the cell's own day.
  // The search stays in `year`, so one week start per month will do.
  const weekStarts: Date[] = [];
  const gridDay = (offset: number) => {
    const date = addDays(own, offset);
    const weekStart = (weekStarts[date.getMonth()] ??= startOfWeek(
      startOfMonth(date),
      { weekStartsOn },
    ));
    date.setHours(
      weekStart.getHours(),
      weekStart.getMinutes(),
      weekStart.getSeconds(),
      weekStart.getMilliseconds(),
    );
    return date;
  };
  const isDisabled = (date: Date) =>
    disabled !== undefined && dateMatchModifiers(date, disabled);

  const date = gridDay(0);
  if (!isDisabled(date)) return { date, enabled: true };

  // The matchers that each disable one run of days: `true`, a range, a
  // `before`, an `after` and a closed interval. An open interval disables
  // two: the days before its `before`, and those after its `after`. A run
  // that holds a span's first and last day holds all of it, so the search
  // skips that span. react-day-picker reads an object with `dayOfWeek` as
  // days of the week, whatever else it holds, so such an object is no run.
  const runs = (Array.isArray(disabled) ? disabled : [disabled]).flatMap(
    (matcher): Matcher[] => {
      if (matcher === true || isDateRange(matcher)) return [matcher];
      if (isDayOfWeekType(matcher)) return [];
      if (isDateInterval(matcher))
        return isAfter(matcher.before, matcher.after)
          ? [matcher]
          : [{ before: matcher.before }, { after: matcher.after }];
      if (isDateAfterType(matcher) || isDateBeforeType(matcher))
        return [matcher];
      return [];
    },
  );

  // The nearest day from `start` to `end` that the day grid enables, the
  // earlier one on a tie
  const nearest = (start: Date, end: Date) => {
    if (
      runs.some(
        (run) => dateMatchModifiers(start, run) && dateMatchModifiers(end, run),
      )
    )
      return undefined;
    const back = differenceInCalendarDays(own, start);
    const ahead = differenceInCalendarDays(end, own);
    for (let offset = 1; offset <= Math.max(back, ahead); offset++) {
      if (offset <= back) {
        const earlier = gridDay(-offset);
        if (!isDisabled(earlier)) return earlier;
      }
      if (offset <= ahead) {
        const later = gridDay(offset);
        if (!isDisabled(later)) return later;
      }
    }
    return undefined;
  };

  const found =
    nearest(startOfMonth(own), endOfMonth(own)) ??
    (within === "year" ? nearest(startOfYear(own), endOfYear(own)) : undefined);
  return { date: found ?? date, enabled: found !== undefined };
}

// The picker's value, the date a pick in the month or year view replaces, as
// `selectDate` sets it: single mode's `selected`, and in range mode the From
// calendar's start and any other calendar's end. Without `mode`, or with
// `mode="multiple"`, the views only navigate, and there is none.
function getValueDate(props: CalendarProps): Date | undefined {
  if (props.mode === "single") return props.selected;
  if (props.mode === "range")
    return props.daterange === "from"
      ? props.selected?.from
      : props.selected?.to;
  return undefined;
}

// The month or year view's cells, in the order they render
function gridCells(
  view: "month" | "year",
  { month, year, yearRows, calendarProps }: CalendarState,
): GridCell[] {
  // The day, and in the year view the month, a pick keeps: the value's, or
  // today's
  const kept =
    calendarProps.mode !== undefined
      ? getSelectedDate(calendarProps.selected, calendarProps.daterange)
      : new Date();
  const value = getValueDate(calendarProps);
  const { disabled, weekStartsOn = 0 } = calendarProps;

  if (view === "month")
    return Array.from({ length: 12 }, (_, i) => {
      const { date, enabled } = viewDay(
        year,
        i,
        kept.getDate(),
        disabled,
        weekStartsOn,
        "month",
      );
      return {
        value: i,
        date,
        disabled: !enabled,
        filled: month.getMonth() === i,
        isValue: value?.getFullYear() === year && value.getMonth() === i,
      };
    });

  return yearRows.flat().map((displayYear) => {
    const { date, enabled } = viewDay(
      displayYear,
      kept.getMonth(),
      kept.getDate(),
      disabled,
      weekStartsOn,
      "year",
    );
    return {
      value: displayYear,
      date,
      disabled: !enabled,
      filled: month.getFullYear() === displayYear,
      isValue: value?.getFullYear() === displayYear,
    };
  });
}

// The value of the cell in the tab order: `remembered`, the cell the arrow
// keys last moved to, else the filled cell, else the first, whichever is
// enabled first. None when no cell is enabled.
function gridTabStop(
  cells: GridCell[],
  remembered: number | null,
): number | undefined {
  const enabled = cells.filter((cell) => !cell.disabled);
  return (
    enabled.find((cell) => cell.value === remembered) ??
    enabled.find((cell) => cell.filled) ??
    enabled[0]
  )?.value;
}

// The index of the cell `key` moves to from the cell at `from`, in a grid
// of rows of three, or undefined if the grid doesn't handle the key.
// - ArrowLeft and ArrowRight move one cell in reading order, across rows,
//   mirrored right to left. ArrowUp and ArrowDown move one row.
// - Home and End go to the start and end of the row; with Ctrl, of the grid.
// - PageUp and PageDown move four rows (the year view's). Where that cell is
//   past the grid's end, or disabled with no enabled cell four rows on, they
//   stop at the furthest enabled cell in the column within those four rows.
// Disabled cells are skipped, carrying on in the same direction, and focus
// stays at the first and last enabled cell.
function gridMove(
  cells: GridCell[],
  from: number,
  key: string,
  ctrlKey: boolean,
  rtl: boolean,
): number | undefined {
  const last = cells.length - 1;
  // The first enabled cell from `start` on, by `step`, or `from` if none is
  const seek = (start: number, step: number) => {
    for (let i = start; i >= 0 && i <= last; i += step)
      if (!cells[i]!.disabled) return i;
    return from;
  };
  const page = (step: number) => {
    const to = seek(from + step, step);
    if (to !== from) return to;
    // The furthest enabled cell in the column, short of four rows
    const back = -Math.sign(step) * 3;
    for (let i = from + step + back; i !== from; i += back)
      if (i >= 0 && i <= last && !cells[i]!.disabled) return i;
    return from;
  };
  const rowStart = from - (from % 3);
  const forward = rtl ? -1 : 1;

  if (ctrlKey) {
    if (key === "Home") return seek(0, 1);
    if (key === "End") return seek(last, -1);
    return undefined;
  }
  switch (key) {
    case "ArrowRight":
      return seek(from + forward, forward);
    case "ArrowLeft":
      return seek(from - forward, -forward);
    case "ArrowDown":
      return seek(from + 3, 3);
    case "ArrowUp":
      return seek(from - 3, -3);
    case "Home":
      return seek(rowStart, 1);
    case "End":
      return seek(Math.min(rowStart + 2, last), -1);
    case "PageDown":
      return page(12);
    case "PageUp":
      return page(-12);
    default:
      return undefined;
  }
}

// The month or year view's tab stop in `grid`, or the day view's, else the
// caption's month toggle: the button a view's focus falls back to
function tabStopOrToggle(
  grid: HTMLElement | null,
  caption: HTMLElement | null,
) {
  return (
    grid?.querySelector<HTMLElement>("button[tabindex='0']") ??
    caption?.querySelector<HTMLElement>("button")
  );
}

// Focuses a month or year the keys moved to. In the year view, scrolls it
// only as far as its scroll box needs, as Tab does, which keeps its
// `scroll-my-1` room for the ring (#284), rather than to the box's centre.
function focusCell(element: HTMLElement | null | undefined) {
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "nearest" });
}

// Goes back or forward `delta` years in the month view, as its previous and
// next buttons do. Returns false, and does nothing, past `minYear` or
// `maxYear`.
function moveYear(
  { month, setMonth, year, minYear, maxYear }: CalendarState,
  delta: number,
): boolean {
  if (year + delta < minYear || year + delta > maxYear) return false;
  setMonth(addYears(month, delta));
  return true;
}

/**
 * An `onOpenAutoFocus` for the popover or dialog that holds a picker's
 * calendar: it opens with focus on `date`'s day, as the APG's date picker
 * dialog does, not on Radix's first tabbable element, the caption's month
 * toggle (#291, #301). When the calendar doesn't show `date` enabled, or there's
 * no `date`, it focuses react-day-picker's tab stop instead: the first
 * selected day shown, else today, else the first enabled day. With neither,
 * Radix's default stays. Calendar makes the focused day the grid's tab stop
 * (#290), so in a DateRangePicker's To calendar `to` is the tab stop at once,
 * not `from`. It reads react-day-picker's DOM: `role="grid"`, the day cells'
 * `data-day` and the day buttons' `tabindex`.
 */
function focusDay(date?: Date) {
  return (event: Event) => {
    const grid = (event.currentTarget as HTMLElement).querySelector(
      '[role="grid"]',
    );
    const day =
      (date &&
        grid?.querySelector<HTMLElement>(
          `[data-day="${format(date, "yyyy-MM-dd")}"] button:not([disabled])`,
        )) ||
      grid?.querySelector<HTMLElement>("button[tabindex='0']");
    if (!day) return;
    event.preventDefault();
    // As Radix focuses: the popover may not be in place yet
    day.focus({ preventScroll: true });
  };
}
