import {
  addMonths,
  addYears,
  format,
  FormatOptions,
  getDaysInMonth,
  isDate,
  isSameMonth,
  isSameYear,
  Locale,
  subMonths,
  subYears,
} from "date-fns";
import {
  Dispatch,
  FC,
  MouseEvent as ReactMouseEvent,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  DateLib,
  DateRange,
  DayPicker,
  DayPickerProps,
  defaultDateLib,
  isDateAfterType,
  isDateBeforeType,
  isDateInterval,
  isDateRange,
  isDatesArray,
  isDayOfWeekType,
  Matcher,
  rangeIncludesDate,
  useDayPicker,
} from "react-day-picker";
import { ChevronLeftIcon } from "../icons/chevron-left";
import { ChevronRightIcon } from "../icons/chevron-right";
import { clx } from "../utils";
import { sharedContext } from "../utils/registry";
import { Button, button_cva as buttonVariants } from "./button";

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

// What Calendar's custom components read from it. They're defined once, at
// module scope, so each keeps its component type across renders and React
// keeps their buttons' DOM nodes, and with them focus (#286). Calendar's
// state reaches them through this context, not through closures.
type CalendarState = {
  view: View;
  // Switches to `view`, and has MonthGrid focus the new view's current
  // button once it renders: the switch removes the button that was pressed
  switchView: (view: View) => void;
  month: Date;
  setMonth: Dispatch<SetStateAction<Date>>;
  year: number;
  setYear: Dispatch<SetStateAction<number>>;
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
  // The props Calendar was given, before its defaults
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

const components: DayPickerProps["components"] = {
  Chevron(props) {
    if (props.orientation === "left") {
      return <ChevronLeftIcon {...props} />;
    }
    return <ChevronRightIcon {...props} />;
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
            ? "text-txt-primary bg-bg-primary-50 ring-fr-primary focus-visible:ring-3"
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
    const {
      view,
      switchView,
      month,
      setMonth,
      year,
      setYear,
      yearRows,
      formatDate,
      calendarProps,
      pendingViewFocus,
      captionRef,
    } = useCalendarState();

    // The open view's outer element: the day or month view's table, or the
    // year view's scroll box
    const gridRef = useRef<HTMLElement | null>(null);
    const setGrid = useCallback((element: HTMLElement | null) => {
      gridRef.current = element;
    }, []);
    const yearRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
      if (view === "year")
        yearRef.current?.scrollIntoView({
          block: "center",
        });

      // A pick or a caption toggle switched the view and removed the button
      // that had focus. Focus the new view's current button: in the day view
      // react-day-picker's tab stop, which focusing also makes its focused
      // day; in the month and year views the shown month or year if it is
      // enabled, else the first enabled one. With no day buttons, the
      // caption's month toggle.
      if (!pendingViewFocus.current) return;
      pendingViewFocus.current = false;
      const grid = gridRef.current;
      const target =
        view === "day"
          ? grid?.querySelector<HTMLElement>("button[tabindex='0']")
          : (grid?.querySelector<HTMLElement>(
              'button[data-selected="true"]:not(:disabled)',
            ) ?? grid?.querySelector<HTMLElement>("button:not(:disabled)"));
      (
        target ?? captionRef.current?.querySelector<HTMLElement>("button")
      )?.focus();
    }, [view, pendingViewFocus, captionRef]);

    return view === "day" ? (
      <table ref={setGrid} {...tableProps} />
    ) : view === "month" ? (
      <table
        ref={setGrid}
        role="grid"
        aria-label={labels.labelMonthDropdown()}
        className="table h-full"
      >
        <tbody>
          {[0, 1, 2, 3].map((row_index) => (
            <tr key={row_index}>
              {[0, 1, 2].map((col_index) => {
                const selected_date =
                  calendarProps.mode !== undefined
                    ? getSelectedDate(
                        calendarProps.selected,
                        calendarProps.daterange,
                      )
                    : new Date();

                const i = row_index * 3 + col_index;

                const date = clampedDate(year, i, selected_date.getDate());

                const isSelected =
                  month.getMonth() === i && month.getFullYear() === year;

                return (
                  <td key={col_index} role="gridcell">
                    <Button
                      data-selected={isSelected}
                      variant={isSelected ? "primary-fill" : "default-ghost"}
                      disabled={
                        calendarProps.disabled
                          ? dateMatchers("month", date, calendarProps.disabled)
                          : false
                      }
                      // Lifted while focused, as a day is
                      className="h-full w-full justify-center focus:relative focus:z-10 disabled:data-[selected=false]:bg-transparent"
                      onClick={(e) => {
                        setMonth(date);
                        switchView("day");
                        selectDate(calendarProps, date, e);
                      }}
                    >
                      {formatDate(date, "MMM")}
                    </Button>
                  </td>
                );
              })}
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
        >
          <tbody>
            {yearRows.map((row, row_index) => (
              <tr key={row_index}>
                {row.map((displayYear, col_index) => {
                  const isSelected = month.getFullYear() === displayYear;

                  const selected_date =
                    calendarProps.mode !== undefined
                      ? getSelectedDate(
                          calendarProps.selected,
                          calendarProps.daterange,
                        )
                      : new Date();

                  const date = clampedDate(
                    displayYear,
                    selected_date.getMonth(),
                    selected_date.getDate(),
                  );

                  return (
                    <td key={col_index} role="gridcell">
                      <Button
                        ref={isSelected ? yearRef : null}
                        data-selected-date={date}
                        data-selected={isSelected}
                        variant={isSelected ? "primary-fill" : "default-ghost"}
                        // Lifted while focused, as a day is. The
                        // keyboard scrolls it 4px clear of the scroll
                        // box's top or bottom, room for the selected
                        // year's band and ring (#284).
                        className="h-full min-h-11 w-full scroll-my-1 justify-center focus:relative focus:z-10 disabled:data-[selected=false]:bg-transparent"
                        disabled={
                          calendarProps.disabled
                            ? dateMatchers("year", date, calendarProps.disabled)
                            : false
                        }
                        onClick={(e) => {
                          setYear(displayYear);
                          // A new Date, cut to the month's length:
                          // `month` can be the author's own Date
                          setMonth(
                            addYears(month, displayYear - month.getFullYear()),
                          );
                          switchView("month");
                          selectDate(calendarProps, date, e);
                        }}
                      >
                        {displayYear}
                      </Button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
  // Outlined: react-day-picker passes the outline variant's classes as
  // `className`, which leaves the default primary-fill's band on focus
  NextMonthButton(props) {
    const { view, month, setMonth, year, setYear, maxYear, nextYearLabel } =
      useCalendarState();
    return view === "day" ? (
      <Button
        variant="default-outline"
        {...props}
        onClick={() => {
          const date = addMonths(month, 1);
          setMonth(date);
          setYear(date.getFullYear());
        }}
        disabled={addMonths(month, 1).getFullYear() > maxYear}
      />
    ) : view === "month" ? (
      <Button
        variant="default-outline"
        {...props}
        aria-label={nextYearLabel}
        onClick={() => {
          const date = addYears(month, 1);
          setMonth(date);
          setYear(year + 1);
        }}
        disabled={year >= maxYear}
      />
    ) : (
      <></>
    );
  },
  // Outlined: react-day-picker passes the outline variant's classes as
  // `className`, which leaves the default primary-fill's band on focus
  PreviousMonthButton(props) {
    const { view, month, setMonth, year, setYear, minYear, previousYearLabel } =
      useCalendarState();
    return view === "day" ? (
      <Button
        variant="default-outline"
        {...props}
        onClick={() => {
          const date = subMonths(month, 1);
          setMonth(date);
          setYear(date.getFullYear());
        }}
        disabled={subMonths(month, 1).getFullYear() < minYear}
      />
    ) : view === "month" ? (
      <Button
        variant="default-outline"
        {...props}
        aria-label={previousYearLabel}
        onClick={() => {
          const date = subYears(month, 1);
          setMonth(date);
          setYear(year - 1);
        }}
        disabled={year <= minYear}
      />
    ) : (
      <></>
    );
  },
};

const Calendar: FC<CalendarProps> = (calendarProps) => {
  const {
    className,
    classNames,
    locale,
    maxYear = 2099,
    month: _month,
    minYear = 1900,
    nextYearLabel = "Go to the Next Year",
    previousYearLabel = "Go to the Previous Year",
    showOutsideDays = true,
    yearOrder = "asc",
    ...props
  } = calendarProps;

  const [view, setView] = useState<View>("day");

  const today = new Date();
  const [month, setMonth] = useState<Date>(_month ?? today);

  const thisYear = _month?.getFullYear() ?? today.getFullYear();
  const [year, setYear] = useState<number>(thisYear);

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

  const pendingViewFocus = useRef(false);
  const switchView = (next: View) => {
    pendingViewFocus.current = true;
    setView(next);
  };
  const captionRef = useRef<HTMLSpanElement>(null);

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
        month,
        setMonth,
        year,
        setYear,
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
        showOutsideDays={showOutsideDays}
        month={month}
        onMonthChange={setMonth}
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
            "[.today:not(.selected)_&]:text-txt-primary [.today:selected)_&]:text-white",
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
      />
    </CalendarStateContext.Provider>
  );
};
Calendar.displayName = "Calendar";

export { Calendar };

function dateMatchers(
  view: "month" | "year",
  date: Date,
  matchers: Matcher | Matcher[],
  dateLib: DateLib = defaultDateLib,
): boolean {
  const matchersArr = !Array.isArray(matchers) ? [matchers] : matchers;
  const { isSameDay, differenceInCalendarDays, isAfter } = dateLib;
  return matchersArr.some((matcher: Matcher) => {
    if (typeof matcher === "boolean") {
      return matcher;
    }
    if (isDate(matcher)) {
      return isSameDay(date, matcher);
    }
    if (isDatesArray(matcher, dateLib)) {
      return matcher.includes(date);
    }
    if (isDateRange(matcher)) {
      if (view === "month") {
        if (isSameMonth(date, matcher.from!)) return false;
        if (isSameMonth(date, matcher.to!)) return false;
      }
      if (view === "year") {
        if (isSameYear(date, matcher.from!)) return false;
        if (isSameYear(date, matcher.to!)) return false;
      }
      return rangeIncludesDate(matcher, date, false, dateLib);
    }
    if (isDayOfWeekType(matcher)) {
      if (!Array.isArray(matcher.dayOfWeek)) {
        return matcher.dayOfWeek === date.getDay();
      }
      return matcher.dayOfWeek.includes(date.getDay());
    }
    if (isDateInterval(matcher)) {
      const diffBefore = differenceInCalendarDays(matcher.before, date);
      const diffAfter = differenceInCalendarDays(matcher.after, date);
      const isDayBefore = diffBefore > 0;
      const isDayAfter = diffAfter < 0;
      const isClosedInterval = isAfter(matcher.before, matcher.after);
      if (view === "month") {
        if (isSameMonth(date, matcher.before)) return false;
        if (isSameMonth(date, matcher.after)) return false;
      }
      if (view === "year") {
        if (isSameYear(date, matcher.before)) return false;
        if (isSameYear(date, matcher.after)) return false;
      }
      if (isClosedInterval) {
        return isDayAfter && isDayBefore;
      } else {
        return isDayBefore || isDayAfter;
      }
    }
    if (isDateAfterType(matcher)) {
      if (view === "month" && isSameMonth(date, matcher.after)) return false;
      if (view === "year" && isSameYear(date, matcher.after)) return false;
      return differenceInCalendarDays(date, matcher.after) > 0;
    }
    if (isDateBeforeType(matcher)) {
      if (view === "month" && isSameMonth(matcher.before, date)) return false;
      if (view === "year" && isSameYear(matcher.before, date)) return false;
      return differenceInCalendarDays(matcher.before, date) > 0;
    }
    if (typeof matcher === "function") {
      return matcher(date);
    }
    return false;
  });
}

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
