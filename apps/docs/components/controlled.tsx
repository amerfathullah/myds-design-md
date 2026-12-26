"use client";

// The develop pages' Controlled previews. Each holds the state its page's
// sample holds, so it changes when used, and passes the rest of its props on.
import { useState, type ComponentProps, type FunctionComponent } from "react";
import { AlertDialog } from "@amerfathullah/myds-react/alert-dialog";
import { Checkbox } from "@amerfathullah/myds-react/checkbox";
import { DateField } from "@amerfathullah/myds-react/date-field";
import { DatePicker } from "@amerfathullah/myds-react/date-picker";
import {
  DateRangePicker,
  type DateRange,
} from "@amerfathullah/myds-react/daterange-picker";
import { Dialog } from "@amerfathullah/myds-react/dialog";
import { Dropdown } from "@amerfathullah/myds-react/dropdown";
import { Input } from "@amerfathullah/myds-react/input";
import { Tooltip } from "@amerfathullah/myds-react/tooltip";

type Held<Props, State extends string> = Omit<
  Props,
  State | "defaultValue" | "defaultChecked" | "defaultOpen"
>;

export const ControlledInput: FunctionComponent<
  Held<ComponentProps<typeof Input>, "value" | "onChange"> & {
    initialValue: string;
  }
> = ({ initialValue, ...props }) => {
  const [value, setValue] = useState(initialValue);
  return (
    <Input
      {...props}
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
};

export const ControlledDateField: FunctionComponent<
  Held<ComponentProps<typeof DateField>, "value" | "onChange"> & {
    initialValue: string;
  }
> = ({ initialValue, ...props }) => {
  const [date, setDate] = useState(initialValue);
  return (
    <DateField
      {...props}
      value={date}
      onChange={(e) => setDate(e.target.value)}
    />
  );
};

export const ControlledCheckbox: FunctionComponent<
  Held<ComponentProps<typeof Checkbox>, "checked" | "onCheckedChange"> & {
    initialChecked?: boolean;
  }
> = ({ initialChecked = false, ...props }) => {
  const [checked, setChecked] = useState<boolean | "indeterminate">(
    initialChecked,
  );
  return <Checkbox {...props} checked={checked} onCheckedChange={setChecked} />;
};

export const ControlledDatePicker: FunctionComponent<
  Held<ComponentProps<typeof DatePicker>, "value" | "onValueChange"> & {
    initialValue: Date;
  }
> = ({ initialValue, ...props }) => {
  const [date, setDate] = useState(initialValue);
  return <DatePicker {...props} value={date} onValueChange={setDate} />;
};

export const ControlledDateRangePicker: FunctionComponent<
  Held<ComponentProps<typeof DateRangePicker>, "value" | "onValueChange"> & {
    initialValue: DateRange;
  }
> = ({ initialValue, ...props }) => {
  const [range, setRange] = useState(initialValue);
  return <DateRangePicker {...props} value={range} onValueChange={setRange} />;
};

export const ControlledAlertDialog: FunctionComponent<
  Held<ComponentProps<typeof AlertDialog>, "open" | "onOpenChange">
> = (props) => {
  const [open, setOpen] = useState(false);
  return <AlertDialog {...props} open={open} onOpenChange={setOpen} />;
};

export const ControlledDialog: FunctionComponent<
  Held<ComponentProps<typeof Dialog>, "open" | "onOpenChange">
> = (props) => {
  const [open, setOpen] = useState(false);
  return <Dialog {...props} open={open} onOpenChange={setOpen} />;
};

export const ControlledDropdown: FunctionComponent<
  Held<ComponentProps<typeof Dropdown>, "open" | "onOpenChange">
> = (props) => {
  const [open, setOpen] = useState(false);
  return <Dropdown {...props} open={open} onOpenChange={setOpen} />;
};

export const ControlledTooltip: FunctionComponent<
  Held<ComponentProps<typeof Tooltip>, "open" | "onOpenChange"> & {
    initialOpen?: boolean;
  }
> = ({ initialOpen = false, ...props }) => {
  const [open, setOpen] = useState(initialOpen);
  return <Tooltip {...props} open={open} onOpenChange={setOpen} />;
};
