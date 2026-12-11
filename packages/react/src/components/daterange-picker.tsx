import { FC } from "react";
import {
  DateAfter,
  DateBefore,
  DateRange,
  Matcher,
  rangeContainsModifiers,
} from "react-day-picker";
import { enGB, ms } from "react-day-picker/locale";
import { format, isSameDay } from "date-fns";
import { useControllableState } from "../hooks";
import { useTriggerNames } from "../hooks/use-trigger-names";
import { disablesWholePicker } from "../utils/disables-whole-picker";
import { Button, button_cva } from "./button";
import { Calendar, focusDay } from "./calendar";
import { Dialog, DialogBody, DialogContent, DialogTrigger } from "./dialog";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { VariantProps } from "class-variance-authority";

export type DateRangePickerProps = {
  defaultValue?: DateRange;
  /**
   * `true`, alone or as an element of an array, disables the whole picker:
   * every trigger it renders, so none of them opens its calendar. Any other
   * Matcher disables only the days it matches, in every calendar the picker
   * renders, even one that matches every day, such as `() => true`.
   * @see {@link https://daypicker.dev/api/type-aliases/Matcher}
   */
  disabled?: Matcher | Matcher[];
  /**
   * `true` keeps disabled days out of the range: a pick whose range would
   * include a day `disabled` matches keeps the picked day and clears the
   * other end. Picking the day an end already holds keeps the value.
   * @default false
   */
  excludeDisabled?: boolean;
  formatStr?: string;
  fromLabel?: string;
  locale?: "en" | "ms";
  maxYear?: number;
  minYear?: number;
  /**
   * Accessible name of the calendars' previous button in their month view,
   * which goes back a year. Screen readers announce it; it isn't shown. Set
   * it in your site's language.
   * @default "Go to the Previous Year"
   */
  previousYearLabel?: string;
  /**
   * Accessible name of the calendars' next button in their month view, which
   * goes forward a year. Screen readers announce it; it isn't shown. Set it
   * in your site's language.
   * @default "Go to the Next Year"
   */
  nextYearLabel?: string;
  /**
   * Accessible name of the dialog the From calendar opens in: the Dialog
   * below `lg:` and the Popover from `lg:` up. Screen readers announce it; it
   * isn't shown. Set it in your site's language: `locale` doesn't change it,
   * and neither does `fromLabel`.
   * @default "Choose start date"
   */
  fromCalendarLabel?: string;
  /**
   * Accessible name of the dialog the To calendar opens in: the Dialog below
   * `lg:` and the Popover from `lg:` up. Screen readers announce it; it isn't
   * shown. Set it in your site's language: `locale` doesn't change it, and
   * neither does `toLabel`.
   * @default "Choose end date"
   */
  toCalendarLabel?: string;
  onValueChange?: (date: DateRange) => void;
  placeholder?: string;
  value?: DateRange;
  size?: VariantProps<typeof button_cva>["size"];
  toLabel?: string;
  yearOrder?: "asc" | "desc";
  /**
   * The id of the field's visible label, such as a Label's `id`. Every
   * trigger is named by it, followed by what the trigger shows, e.g. "Travel
   * dates From: 12 Mar 2024". A Label's `htmlFor` can't name the picker, so
   * use this.
   */
  "aria-labelledby"?: string;
  /**
   * Accessible name of the picker, when no visible label names it. Every
   * trigger is named by it, followed by what the trigger shows, e.g. "Tarikh
   * perjalanan Dari: 12 Mac 2024". Screen readers announce it; it isn't
   * shown. Set it in your site's language. `aria-labelledby` wins if you pass
   * both.
   */
  "aria-label"?: string;
  /**
   * The id of an element whose text describes the picker, such as a hint
   * under its label. Every trigger takes it.
   */
  "aria-describedby"?: string;
};

// The triggers DateRangePicker renders: a dialog's and a popover's for each
// end of the range
type Trigger = "dialog-from" | "dialog-to" | "popover-from" | "popover-to";

// The classes of each trigger's "From:" / "To:" prefix. It dims with the
// trigger it sits in, which a `disabled` that holds `true`, alone or in an
// array, or a disabled `<fieldset>` disables. A button can't hold another, so `in-[button:disabled]:` matches
// only that trigger. An unnamed `group-disabled:` would also match a
// `<fieldset disabled className="group">` whose first `<legend>` holds an
// enabled picker.
const prefixClassName =
  "text-txt-black-500 in-[button:disabled]:text-txt-black-disabled";

/**
 * The DateRangePicker component allows users to select a range of dates from an interactive calendar.
 * @see {@link https://design.digital.gov.my/?path=/docs/myds-react-daterangepicker--docs}
 */
const DateRangePicker: FC<DateRangePickerProps> = ({
  defaultValue,
  disabled,
  excludeDisabled,
  formatStr = "dd MMM yyy",
  fromLabel,
  locale = "en",
  onValueChange,
  placeholder = "dd / mm / yyyy",
  value,
  size,
  toLabel,
  fromCalendarLabel = "Choose start date",
  toCalendarLabel = "Choose end date",
  "aria-labelledby": ariaLabelledBy,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  ...rest
}) => {
  // react-day-picker's range-selection props, which an untyped spread can
  // carry here, are taken out so they don't reach the calendars: the picker
  // works out each pick itself
  const {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- taken out so it doesn't reach the calendars
    min,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- taken out so it doesn't reach the calendars
    max,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- taken out so it doesn't reach the calendars
    resetOnSelect,
    ...props
  } = rest as typeof rest & {
    min?: unknown;
    max?: unknown;
    resetOnSelect?: unknown;
  };

  const [selectedDateRange, setSelectedDateRange] = useControllableState({
    prop: value,
    onChange: onValueChange,
    defaultProp: defaultValue,
  });

  const names = useTriggerNames(ariaLabelledBy, ariaLabel);
  // The ids of the elements in each trigger that hold its prefix and its date
  const prefixId = (trigger: Trigger) => `${names.id}${trigger}-prefix`;
  const dateId = (trigger: Trigger) => `${names.id}${trigger}-date`;
  // A trigger's `aria-labelledby`: the label, then its prefix and date
  const labelledBy = (trigger: Trigger) =>
    names.labelledBy(prefixId(trigger), dateId(trigger));

  // Whether `disabled` disables all four triggers, not only days
  const pickerDisabled = disablesWholePicker(disabled);

  const isMS = locale === "ms";
  const _locale = isMS ? ms : enGB;
  const formatDate = (date: Date) =>
    format(date, formatStr, {
      locale: _locale,
    });

  const dateBefore: DateBefore = {
    // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
    before: selectedDateRange?.from!,
  };
  const dateAfter: DateAfter = {
    // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
    after: selectedDateRange?.to!,
  };

  // A pick in the From calendar sets only `from`, and one in the To calendar
  // only `to`; the other end keeps its Date, or stays unset. react-day-picker
  // passes the picked day as onSelect's second argument. Its first, the range
  // it works out, is for one calendar that holds both ends: it moves `from`
  // when `to` is picked, fills both ends of an empty range, and is
  // `undefined` when only `to` is set (#292). Picking the day the end already
  // holds keeps the value, time of day included, in a new Date. Otherwise,
  // with `excludeDisabled`, a pick whose range would hold a disabled day
  // keeps the picked day and clears the other end. The re-pick check reads
  // each end as rendered, not from its Date, which Calendar's month and year
  // views may hold and change.
  const fromTime = selectedDateRange?.from?.getTime();
  const toTime = selectedDateRange?.to?.getTime();
  const pick = (end: "from" | "to") => (_: DateRange, day: Date) => {
    const from = selectedDateRange?.from;
    const to = selectedDateRange?.to;
    const held = end === "from" ? fromTime : toTime;
    if (held !== undefined && isSameDay(day, held)) {
      const date = new Date(held);
      setSelectedDateRange(
        end === "from" ? { from: date, to } : { from, to: date },
      );
      return;
    }
    const range: DateRange =
      end === "from" ? { from: day, to } : { from, to: day };
    if (
      excludeDisabled &&
      disabled !== undefined &&
      range.from &&
      range.to &&
      rangeContainsModifiers({ from: range.from, to: range.to }, disabled)
    ) {
      setSelectedDateRange(
        end === "from"
          ? { from: day, to: undefined }
          : { from: undefined, to: day },
      );
      return;
    }
    setSelectedDateRange(range);
  };

  return (
    <>
      {names.hiddenLabel}

      {/* Mobile */}
      <div className="text-txt-black-900 flex items-center gap-1.5 lg:hidden">
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="default-outline"
              size={size}
              className="whitespace-nowrap"
              disabled={pickerDisabled}
              aria-labelledby={labelledBy("dialog-from")}
              aria-describedby={ariaDescribedBy}
            >
              <span id={prefixId("dialog-from")} className={prefixClassName}>
                {fromLabel ? fromLabel : isMS ? "Dari:" : "From:"}
              </span>
              <span id={dateId("dialog-from")}>
                {selectedDateRange?.from
                  ? formatDate(selectedDateRange.from)
                  : placeholder}
              </span>
            </Button>
          </DialogTrigger>
          <DialogBody
            className="w-fit min-w-fit"
            hideClose
            aria-label={fromCalendarLabel}
            onOpenAutoFocus={focusDay(selectedDateRange?.from)}
          >
            <DialogContent className="w-[304px] p-0">
              <Calendar
                disabled={
                  selectedDateRange?.to
                    ? disabled
                      ? Array.isArray(disabled)
                        ? [...disabled, dateAfter]
                        : [disabled, dateAfter]
                      : dateAfter
                    : disabled
                }
                locale={_locale}
                mode="range"
                month={selectedDateRange?.from}
                onSelect={pick("from")}
                required
                selected={selectedDateRange}
                daterange="from"
                {...props}
              />
            </DialogContent>
          </DialogBody>
        </Dialog>
        -
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="default-outline"
              size={size}
              className="whitespace-nowrap"
              disabled={pickerDisabled}
              aria-labelledby={labelledBy("dialog-to")}
              aria-describedby={ariaDescribedBy}
            >
              <span id={prefixId("dialog-to")} className={prefixClassName}>
                {toLabel ? toLabel : isMS ? "Hingga:" : "To:"}
              </span>
              <span id={dateId("dialog-to")}>
                {selectedDateRange?.to
                  ? formatDate(selectedDateRange.to)
                  : placeholder}
              </span>
            </Button>
          </DialogTrigger>
          <DialogBody
            className="w-fit min-w-fit"
            hideClose
            aria-label={toCalendarLabel}
            onOpenAutoFocus={focusDay(selectedDateRange?.to)}
          >
            <DialogContent className="w-[304px] p-0">
              <Calendar
                disabled={
                  selectedDateRange?.from
                    ? disabled
                      ? Array.isArray(disabled)
                        ? [...disabled, dateBefore]
                        : [disabled, dateBefore]
                      : dateBefore
                    : disabled
                }
                locale={_locale}
                mode="range"
                month={selectedDateRange?.to}
                onSelect={pick("to")}
                required
                selected={selectedDateRange}
                daterange="to"
                {...props}
              />
            </DialogContent>
          </DialogBody>
        </Dialog>
      </div>

      {/* Desktop */}
      <div className="text-txt-black-900 hidden items-center gap-1.5 lg:flex">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="default-outline"
              size={size}
              className="whitespace-nowrap"
              disabled={pickerDisabled}
              aria-labelledby={labelledBy("popover-from")}
              aria-describedby={ariaDescribedBy}
            >
              <span id={prefixId("popover-from")} className={prefixClassName}>
                {fromLabel ? fromLabel : isMS ? "Dari:" : "From:"}
              </span>
              <span id={dateId("popover-from")}>
                {selectedDateRange?.from
                  ? formatDate(selectedDateRange.from)
                  : placeholder}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[304px] p-0"
            align="start"
            aria-label={fromCalendarLabel}
            onOpenAutoFocus={focusDay(selectedDateRange?.from)}
          >
            <Calendar
              disabled={
                selectedDateRange?.to
                  ? disabled
                    ? Array.isArray(disabled)
                      ? [...disabled, dateAfter]
                      : [disabled, dateAfter]
                    : dateAfter
                  : disabled
              }
              locale={_locale}
              mode="range"
              month={selectedDateRange?.from}
              onSelect={pick("from")}
              required
              selected={selectedDateRange}
              daterange="from"
              {...props}
            />
          </PopoverContent>
        </Popover>
        -
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="default-outline"
              size={size}
              className="whitespace-nowrap"
              disabled={pickerDisabled}
              aria-labelledby={labelledBy("popover-to")}
              aria-describedby={ariaDescribedBy}
            >
              <span id={prefixId("popover-to")} className={prefixClassName}>
                {toLabel ? toLabel : isMS ? "Hingga:" : "To:"}
              </span>
              <span id={dateId("popover-to")}>
                {selectedDateRange?.to
                  ? formatDate(selectedDateRange.to)
                  : placeholder}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[304px] p-0"
            align="end"
            aria-label={toCalendarLabel}
            onOpenAutoFocus={focusDay(selectedDateRange?.to)}
          >
            <Calendar
              disabled={
                selectedDateRange?.from
                  ? disabled
                    ? Array.isArray(disabled)
                      ? [...disabled, dateBefore]
                      : [disabled, dateBefore]
                    : dateBefore
                  : disabled
              }
              locale={_locale}
              mode="range"
              month={selectedDateRange?.to}
              onSelect={pick("to")}
              required
              selected={selectedDateRange}
              daterange="to"
              {...props}
            />
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
};
DateRangePicker.displayName = "DateRangePicker";

export { DateRangePicker };

export type { DateRange };
