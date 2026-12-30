"use client";

import {
  ComponentPropsWithoutRef,
  ForwardRefExoticComponent,
  KeyboardEvent,
  ReactNode,
  RefAttributes,
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CheckCircleFillIcon } from "../icons/check-circle-fill";
import { ChevronDownFillIcon } from "../icons/chevron-down-fill";
import { CrossIcon } from "../icons/cross";
import { SearchIcon } from "../icons/search";
import { clx } from "../utils";
import { composeEventHandlers } from "../utils/compose-event-handlers";
import { focusWithoutScroll } from "../utils/focus";
import { dropClosingTap, usePointerClose } from "../utils/pointer-close";
import { useBothRefs } from "../utils/set-ref";
import { Button, ButtonIcon } from "./button";
import { Checkbox } from "./checkbox";
import { Pill } from "./pill";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import {
  select_counter_cva,
  select_icon_cva,
  select_item_cva,
  select_tick_cva,
  select_trigger_cva,
} from "../utils/select-styles";

// Runs before the browser paints, as a layout effect. On the server it's an
// effect, which never runs there, so React 18 doesn't warn.
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface ComboboxOption {
  /** What `value` holds and a form submits */
  value: string;
  /** The option's text, which the search looks in */
  label: string;
  /** A second, smaller line under the label */
  description?: string;
  /** The heading it's under. Options of one group follow each other. */
  group?: string;
  disabled?: boolean;
}

interface ComboboxBase extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children" | "defaultValue" | "name" | "onChange" | "type" | "value"
> {
  options: readonly ComboboxOption[];
  size?: "small" | "medium" | "large";
  variant?: "outline" | "ghost";
  /** Text before the value in the trigger, such as a filter's name */
  label?: ReactNode;
  /** Text in the trigger while nothing is selected */
  placeholder?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which side of the options the search field is on */
  searchPosition?: "top" | "bottom";
  /** The search field's accessible name, and its placeholder */
  searchLabel?: string;
  /** Text in place of the options when none matches */
  noResultsLabel?: string;
  /** The name a form submits the value under, once per selected option */
  name?: string;
  required?: boolean;
}

interface ComboboxSingle extends ComboboxBase {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  tags?: never;
  clearLabel?: never;
  removeLabel?: never;
}

interface ComboboxMultiple extends ComboboxBase {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Shows the selected options in the search field, each with a remove button */
  tags?: boolean;
  /** The button under the options that clears the selection */
  clearLabel?: string;
  /** Names a tag's remove button from its option's label */
  removeLabel?: (label: string) => string;
}

export type ComboboxProps = ComboboxSingle | ComboboxMultiple;

const listOf = (value: string | string[] | undefined) =>
  value === undefined || value === "" ? [] : ([] as string[]).concat(value);

// Text as the search compares it: without case or accents
const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

// A label's text without what isn't its name: what it hides from assistive
// technology, such as a required field's asterisk, and the trigger it may wrap
const labelText = (label: HTMLLabelElement) => {
  const copy = label.cloneNode(true) as HTMLLabelElement;
  copy
    .querySelectorAll('[aria-hidden="true"], button')
    .forEach((node) => node.remove());
  return copy.textContent?.trim() ?? "";
};

const field_size = {
  small: "min-h-8 px-2.5 py-1 text-body-sm",
  medium: "min-h-10 px-3 py-1.5 text-body-md",
  large: "min-h-11 px-3.5 py-1.5 text-body-lg",
};

const list_size = { small: "max-h-64", medium: "max-h-72", large: "max-h-80" };

/**
 * A select whose menu has a search field, for a list too long to scan. With
 * `multiple` it stays open while options are picked, and has a button that
 * clears them. Focus goes to the search field as it opens; the arrow keys
 * move through the options from there, Enter picks one, and Tab reaches the
 * other controls. For a short list, use Select.
 */
const Combobox: ForwardRefExoticComponent<
  ComboboxProps & RefAttributes<HTMLButtonElement>
> = forwardRef<HTMLButtonElement, ComboboxProps>((props, ref) => {
  const {
    options,
    multiple = false,
    value,
    defaultValue,
    onValueChange,
    size = "small",
    variant = "outline",
    label,
    placeholder,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    searchPosition = "top",
    searchLabel = "Search",
    noResultsLabel = "No results",
    tags = false,
    clearLabel = "Clear",
    removeLabel = (text: string) => `Remove ${text}`,
    name,
    required,
    form,
    disabled,
    id: idProp,
    className,
    onKeyDown,
    "aria-labelledby": labelledBy,
    ...rest
  } = props;

  const generatedId = useId();
  const id = idProp ?? generatedId;
  const listId = `${generatedId}-list`;
  const optionId = (option: ComboboxOption) =>
    `${generatedId}-${options.indexOf(option)}`;

  const [ownValue, setOwnValue] = useState(() => listOf(defaultValue));
  const selected = value === undefined ? ownValue : listOf(value);
  const select = (next: string[]) => {
    if (value === undefined) setOwnValue(next);
    (onValueChange as ((value: string | string[]) => void) | undefined)?.(
      multiple ? next : (next[0] ?? ""),
    );
  };

  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openProp ?? ownOpen;
  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    onOpenChange?.(next);
  };

  const [query, setQuery] = useState("");
  const matches = useMemo(() => {
    const words = plain(query);
    return options.filter((option) => plain(option.label).includes(words));
  }, [options, query]);
  // The highlighted option, by its value. It counts only while it's shown.
  const [highlighted, setHighlighted] = useState<string>();
  const active = matches.find(
    (option) => option.value === highlighted && !option.disabled,
  );

  const trigger = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useBothRefs(
    ref,
    useCallback((node: HTMLButtonElement | null) => {
      trigger.current = node;
    }, []),
  );
  // Its name and its value are read apart, as Select's are. A string `label`
  // names it, unless an `aria-label`, an `aria-labelledby` or a Label does,
  // which the button's `labels` hold once it's mounted.
  const labelId = `${generatedId}-label`;
  const namedByProps =
    rest["aria-label"] !== undefined || labelledBy !== undefined;
  const [hasLabels, setHasLabels] = useState(false);
  // What the Label says, which names the panel and the list too. It names the
  // trigger alone, and they would take the trigger's value for its name.
  const [labelsText, setLabelsText] = useState("");
  // After every render, as a Label can come or go with any of them
  useBeforePaint(() => {
    const labels = Array.from(trigger.current?.labels ?? []);
    setHasLabels(labels.length > 0);
    setLabelsText(labels.map(labelText).filter(Boolean).join(" "));
  });
  const labelNames =
    typeof label === "string" && label !== "" && !namedByProps && !hasLabels;
  const triggerLabelledBy = labelNames ? labelId : labelledBy;
  // The panel's and the list's name. The open panel hides the trigger from
  // assistive technology, so they take its name, and don't point to it unless
  // it has none.
  const popupLabel =
    labelledBy === undefined ? (rest["aria-label"] ?? labelsText) : "";
  const popupName =
    popupLabel !== ""
      ? { "aria-label": popupLabel }
      : { "aria-labelledby": triggerLabelledBy ?? id };

  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const { contentRef, returnFocus } = usePointerClose(trigger);

  // Each opening starts with every option, at the first selected one
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      const enabled = options.filter((option) => !option.disabled);
      setHighlighted(
        (
          enabled.find((option) => selected.includes(option.value)) ??
          enabled[0]
        )?.value,
      );
    }
  }

  const activeId = active && optionId(active);
  const scrollToOption = (id: string) => {
    const option = list.current?.ownerDocument.getElementById(id);
    option?.scrollIntoView({ block: "nearest" });
  };
  // Whether the highlight moved by key or query, so its option scrolls into
  // view. One the pointer moved it to is in view already.
  const scrolls = useRef(true);
  useEffect(() => {
    if (open && activeId && scrolls.current) scrollToOption(activeId);
  }, [open, activeId]);

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (!multiple) {
      select([option.value]);
      setOpen(false);
      return;
    }
    select(
      selected.includes(option.value)
        ? selected.filter((item) => item !== option.value)
        : [...selected, option.value],
    );
  };

  const handleSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    // A key that builds a character, as in Chinese or Japanese
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const enabled = matches.filter((option) => !option.disabled);
      const down = event.key === "ArrowDown";
      const at = active ? enabled.indexOf(active) : down ? -1 : enabled.length;
      const next = enabled[at + (down ? 1 : -1)];
      scrolls.current = true;
      if (next) setHighlighted(next.value);
    } else if (event.key === "Enter") {
      // Never a form's submit: the field is only for finding an option
      event.preventDefault();
      if (active) pick(active);
    } else if (
      event.key === "Backspace" &&
      tags &&
      query === "" &&
      !event.repeat
    ) {
      select(selected.slice(0, -1));
    }
  };

  const labelOf = (item: string) =>
    options.find((option) => option.value === item)?.label ?? item;

  // The options in order, under a heading where a group starts
  const groups: { name?: string; options: ComboboxOption[] }[] = [];
  for (const option of matches) {
    const last = groups[groups.length - 1];
    if (last && last.name === option.group) last.options.push(option);
    else groups.push({ name: option.group, options: [option] });
  }

  const renderOption = (option: ComboboxOption) => {
    const checked = selected.includes(option.value);
    return (
      // The search field keeps focus and answers the keys
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
      <div
        key={option.value}
        id={optionId(option)}
        role="option"
        aria-selected={checked}
        aria-disabled={option.disabled || undefined}
        data-highlighted={option === active ? "" : undefined}
        className={clx(
          select_item_cva({ size, multiple, disabled: option.disabled }),
          "relative scroll-my-1",
          option.description && "items-start",
        )}
        onPointerMove={() => {
          if (option.disabled || option === active) return;
          scrolls.current = false;
          setHighlighted(option.value);
        }}
        // Focus stays in the search field
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => pick(option)}
      >
        {multiple && (
          // Only draws the state, which the option itself announces
          <Checkbox
            ref={(node) => node?.setAttribute("inert", "")}
            checked={checked}
            disabled={option.disabled}
            aria-hidden
            tabIndex={-1}
            className={clx(
              "pointer-events-none shrink-0",
              option.description && "mt-0.5",
            )}
          />
        )}
        <span className="min-w-0 break-words">
          {option.label}
          {option.description && (
            <span
              className={clx(
                "text-body-xs block font-normal",
                option.disabled
                  ? "text-txt-black-disabled"
                  : "text-txt-black-500",
              )}
            >
              {option.description}
            </span>
          )}
        </span>
        {!multiple && checked && (
          <CheckCircleFillIcon
            aria-hidden="true"
            data-size={size}
            className={clx(select_tick_cva(), "absolute right-2.5")}
          />
        )}
      </div>
    );
  };

  const searchField = (
    <div className="p-1.5">
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- only for the pointer; the input in it is the control */}
      <div
        className={clx(
          "border-bg-black-500 bg-bg-white flex flex-wrap items-center gap-1.5 rounded-md border",
          "has-[input:focus]:ring-fr-primary has-[input:focus]:border-otl-primary-300 has-[input:focus]:ring-3",
          field_size[size],
        )}
        // A press beside the text puts the cursor in it, as in any field
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          search.current?.focus();
        }}
      >
        {tags &&
          selected.map((item) => (
            <Pill
              key={item}
              size="small"
              closeLabel={removeLabel(labelOf(item))}
              onDismiss={() => {
                select(selected.filter((other) => other !== item));
                if (search.current) focusWithoutScroll(search.current);
              }}
            >
              {labelOf(item)}
            </Pill>
          ))}
        <input
          ref={search}
          type="text"
          role="combobox"
          aria-label={searchLabel}
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          placeholder={searchLabel}
          value={query}
          onChange={(event) => {
            const words = plain(event.target.value);
            scrolls.current = true;
            setQuery(event.target.value);
            setHighlighted(
              options.find(
                (option) =>
                  !option.disabled && plain(option.label).includes(words),
              )?.value,
            );
          }}
          onKeyDown={handleSearchKey}
          className="text-txt-black-900 placeholder:text-txt-black-500 min-w-20 flex-1 bg-transparent focus:outline-hidden"
        />
        <SearchIcon
          aria-hidden="true"
          className="text-txt-black-500 size-5 shrink-0"
        />
      </div>
    </div>
  );

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild role="combobox">
        <button
          ref={triggerRef}
          type="button"
          {...rest}
          id={id}
          aria-labelledby={triggerLabelledBy}
          disabled={disabled}
          className={clx(select_trigger_cva({ size, variant }), className)}
          onKeyDown={composeEventHandlers(onKeyDown, (event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            setOpen(true);
          })}
        >
          {label != null && (
            // While it names the trigger, only the trigger's
            // `aria-labelledby` reads it, and the value follows it
            <span
              id={labelId}
              aria-hidden={labelNames || undefined}
              className={clx(
                multiple ? "text-txt-black-900" : "text-txt-black-500",
                "in-[button:disabled]:text-txt-black-disabled",
              )}
            >
              {label}
            </span>
          )}
          {selected.length === 0 ? (
            placeholder != null && (
              <span className="text-txt-black-500 in-[button:disabled]:text-txt-black-disabled">
                {placeholder}
              </span>
            )
          ) : multiple ? (
            <span className={select_counter_cva({ size })}>
              {selected.length}
            </span>
          ) : (
            <span className="min-w-0 truncate">
              {labelOf(selected[0] ?? "")}
            </span>
          )}
          <ChevronDownFillIcon
            aria-hidden="true"
            className={clx(select_icon_cva({ size }), "ml-auto shrink-0")}
          />
        </button>
      </PopoverTrigger>
      {(name || required) && (
        <FormControl
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          multiple={multiple}
          selected={selected}
          onReset={() => select(listOf(defaultValue))}
          onFocus={() => trigger.current?.focus()}
        />
      )}
      <PopoverContent
        ref={contentRef}
        align="start"
        sideOffset={6}
        {...popupName}
        className="flex max-h-(--radix-popover-content-available-height) w-80 max-w-[calc(100vw-1rem)] min-w-(--radix-popover-trigger-width) flex-col overflow-hidden rounded-xl p-0"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          search.current?.focus({ preventScroll: true });
          // The list is on the page only from now on
          if (activeId) scrollToOption(activeId);
        }}
        onPointerDownOutside={({ detail }) =>
          dropClosingTap(detail.originalEvent)
        }
        onCloseAutoFocus={() => returnFocus({ preventScroll: true })}
      >
        {searchPosition === "top" && searchField}
        <div
          ref={list}
          id={listId}
          role="listbox"
          {...popupName}
          aria-multiselectable={multiple || undefined}
          // The arrow keys scroll it, from the search field
          tabIndex={-1}
          className={clx(
            "min-h-0 flex-1 overflow-y-auto p-1.5 empty:hidden focus:outline-hidden",
            searchPosition === "top" && "pt-0",
            searchPosition === "bottom" && "pb-0",
            list_size[size],
          )}
        >
          {groups.map(({ name: group, options }, index) =>
            group === undefined ? (
              options.map(renderOption)
            ) : (
              <div
                key={`${group}-${index}`}
                role="group"
                aria-labelledby={`${generatedId}-group-${index}`}
              >
                <div
                  id={`${generatedId}-group-${index}`}
                  className="text-body-xs text-txt-black-500 px-2.5 py-1.5 font-semibold"
                >
                  {group}
                </div>
                {options.map(renderOption)}
              </div>
            ),
          )}
        </div>
        {/* Always here, so that a screen reader reads what appears in it */}
        <div role="status">
          {matches.length === 0 && (
            <p className="text-body-sm text-txt-black-500 px-4 py-2.5">
              {noResultsLabel}
            </p>
          )}
        </div>
        {searchPosition === "bottom" && searchField}
        {multiple && selected.length > 0 && (
          <div className="border-otl-gray-200 border-t p-1.5">
            <Button
              type="button"
              variant="default-ghost"
              size={size}
              // Its text and icon line up with the options'
              className="w-full gap-2 pl-[9px] focus-visible:ring-inset"
              onClick={() => {
                select([]);
                // The button goes, and the next step is to search again
                if (search.current) focusWithoutScroll(search.current);
              }}
            >
              <ButtonIcon>
                <CrossIcon aria-hidden="true" />
              </ButtonIcon>
              {clearLabel}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
});
Combobox.displayName = "Combobox";

// What a form submits, checks and resets: a hidden native <select> with one
// option per selected value. A `required` one that's empty stops the form,
// and the browser focuses it, which passes focus on to the trigger.
function FormControl({
  selected,
  onReset,
  onFocus,
  ...props
}: Pick<
  ComponentPropsWithoutRef<"select">,
  "disabled" | "form" | "multiple" | "name" | "onFocus" | "required"
> & {
  selected: string[];
  onReset: () => void;
}) {
  const control = useRef<HTMLSelectElement>(null);
  const reset = useRef(onReset);
  useEffect(() => {
    reset.current = onReset;
  });
  useEffect(() => {
    const owner = control.current?.form;
    const handleReset = () => reset.current();
    owner?.addEventListener("reset", handleReset);
    return () => owner?.removeEventListener("reset", handleReset);
  }, [props.form]);
  return (
    <select
      ref={control}
      aria-hidden
      tabIndex={-1}
      {...props}
      value={props.multiple ? selected : (selected[0] ?? "")}
      onChange={() => {}}
      onFocus={onFocus}
      className="sr-only"
    >
      {!props.multiple && <option value="" />}
      {selected.map((item) => (
        <option key={item} value={item} />
      ))}
    </select>
  );
}

export { Combobox };
