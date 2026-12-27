import { FC, MouseEvent, ReactElement, useState } from "react";
import { DayEventHandler, Matcher } from "react-day-picker";
import { enGB, ms } from "react-day-picker/locale";
import { format } from "date-fns";
import { useControllableState } from "../hooks";
import { useTriggerNames } from "../hooks/use-trigger-names";
import { clx } from "../utils";
import { disablesWholePicker } from "../utils/disables-whole-picker";
import { CalendarIcon } from "../icons/calendar";
import { Button, button_cva, ButtonIcon } from "./button";
import { Calendar, focusDay } from "./calendar";
import { CalendarDialogBody, pickerTriggerBorder } from "./calendar-dialog";
import { Dialog, DialogTrigger } from "./dialog";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { VariantProps } from "class-variance-authority";

type DatePickerProps = {
  defaultValue?: Date;
  /**
   * `true`, alone or as an element of an array, disables the whole picker:
   * every trigger it renders, so none of them opens its calendar. Any other
   * Matcher disables only the days it matches, in every calendar the picker
   * renders, even one that matches every day, such as `() => true`.
   * @see {@link https://daypicker.dev/api/type-aliases/Matcher}
   */
  disabled?: Matcher | Matcher[];
  formatStr?: string;
  icon?: ReactElement;
  locale?: "en" | "ms";
  maxYear?: number;
  minYear?: number;
  /**
   * Accessible name of the calendar's previous button in its month view,
   * which goes back a year. Screen readers announce it; it isn't shown. Set
   * it in your site's language.
   * @default "Go to the Previous Year"
   */
  previousYearLabel?: string;
  /**
   * Accessible name of the calendar's next button in its month view, which
   * goes forward a year. Screen readers announce it; it isn't shown. Set it
   * in your site's language.
   * @default "Go to the Next Year"
   */
  nextYearLabel?: string;
  /**
   * Accessible name of the dialog the calendar opens in: the Dialog below
   * `lg:` and the Popover from `lg:` up. Screen readers announce it; it isn't
   * shown. Set it in your site's language: `locale` doesn't change it.
   * @default "Choose date"
   */
  calendarLabel?: string;
  /**
   * Text of the button under the calendar that closes it without a pick. It
   * shows below `lg:`, where the calendar opens in a dialog.
   * @default "Close", or "Tutup" with `locale="ms"`
   */
  closeLabel?: string;
  placeholder?: string;
  value?: Date;
  onValueChange?: (date: Date) => void;
  size?: VariantProps<typeof button_cva>["size"];
  yearOrder?: "asc" | "desc";
  /**
   * The id of the field's visible label, such as a Label's `id`. Every
   * trigger is named by it, followed by what the trigger shows, e.g. "Date of
   * birth 12 Mar 2024". A Label's `htmlFor` can't name the picker, so use
   * this.
   */
  "aria-labelledby"?: string;
  /**
   * Accessible name of the picker, when no visible label names it. Every
   * trigger is named by it, followed by what the trigger shows, e.g. "Tarikh
   * lahir 12 Mac 2024". Screen readers announce it; it isn't shown. Set it in
   * your site's language. `aria-labelledby` wins if you pass both.
   */
  "aria-label"?: string;
  /**
   * The id of an element whose text describes the picker, such as a hint
   * under its label. Every trigger takes it.
   */
  "aria-describedby"?: string;
};

/**
 * The DatePicker component allows users to select a date from an interactive calendar.
 * @see {@link https://design.digital.gov.my/?path=/docs/myds-react-datepicker--docs}
 */
const DatePicker: FC<DatePickerProps> = ({
  defaultValue,
  disabled,
  formatStr = "dd MMM yyy",
  icon,
  locale = "en",
  onValueChange,
  placeholder = "dd / mm / yyyy",
  value,
  size,
  calendarLabel = "Choose date",
  closeLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  ...rest
}) => {
  // An `onDayClick` an untyped spread carries still reaches the calendars,
  // and runs before the pick closes them
  const { onDayClick, ...props } = rest as typeof rest & {
    onDayClick?: DayEventHandler<MouseEvent>;
  };

  // Whether each of the picker's calendars is open: the dialog's, below
  // `lg:`, and the popover's. A pick of an enabled day closes its calendar,
  // and Radix returns focus to the trigger. Month and year picks, previous
  // and next, and keys that only move focus leave it open (#299).
  const [dialogOpen, setDialogOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const closeOnPick =
    (setOpen: (open: boolean) => void): DayEventHandler<MouseEvent> =>
    (...args) => {
      onDayClick?.(...args);
      setOpen(false);
    };

  const [date, setDate] = useControllableState({
    prop: value,
    onChange: onValueChange,
    defaultProp: defaultValue,
  });

  const { id, hiddenLabel, labelledBy } = useTriggerNames(
    ariaLabelledBy,
    ariaLabel,
  );
  // The id of the element in each trigger that holds its text
  const dialogTextId = `${id}dialog-text`;
  const popoverTextId = `${id}popover-text`;

  // Whether `disabled` disables both triggers, not only days
  const pickerDisabled = disablesWholePicker(disabled);

  const _locale = locale === "en" ? enGB : ms;
  // Shown, so it follows `locale`, as DateRangePicker's prefixes do
  const closeText = closeLabel ?? (locale === "ms" ? "Tutup" : "Close");
  const formatDate = (date: Date) =>
    format(date, formatStr, {
      locale: _locale,
    });

  return (
    <>
      {hiddenLabel}

      {/* Mobile */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="default-outline"
            size={size}
            className={clx("flex lg:hidden", pickerTriggerBorder)}
            disabled={pickerDisabled}
            aria-labelledby={labelledBy(dialogTextId)}
            aria-describedby={ariaDescribedBy}
          >
            <ButtonIcon aria-hidden="true">
              {icon ?? <CalendarIcon />}
            </ButtonIcon>
            <span id={dialogTextId}>
              {date ? formatDate(date) : placeholder}
            </span>
          </Button>
        </DialogTrigger>
        <CalendarDialogBody
          closeLabel={closeText}
          className="sm:w-fit"
          aria-label={calendarLabel}
          onOpenAutoFocus={focusDay(date)}
        >
          <Calendar
            disabled={disabled}
            locale={_locale}
            mode="single"
            month={date}
            onSelect={setDate}
            required
            selected={date}
            {...props}
            onDayClick={closeOnPick(setDialogOpen)}
          />
        </CalendarDialogBody>
      </Dialog>

      {/* Desktop */}
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="default-outline"
            size={size}
            className={clx("hidden lg:flex", pickerTriggerBorder)}
            disabled={pickerDisabled}
            aria-labelledby={labelledBy(popoverTextId)}
            aria-describedby={ariaDescribedBy}
          >
            <ButtonIcon aria-hidden="true">
              {icon ?? <CalendarIcon />}
            </ButtonIcon>
            <span id={popoverTextId}>
              {date ? formatDate(date) : placeholder}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[304px] p-0"
          align="start"
          aria-label={calendarLabel}
          onOpenAutoFocus={focusDay(date)}
        >
          <Calendar
            disabled={disabled}
            locale={_locale}
            mode="single"
            month={date}
            onSelect={setDate}
            required
            selected={date}
            {...props}
            onDayClick={closeOnPick(setPopoverOpen)}
          />
        </PopoverContent>
      </Popover>
    </>
  );
};
DatePicker.displayName = "DatePicker";

export { DatePicker };
