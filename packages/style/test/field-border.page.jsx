// The page field-border.test.mjs renders in Chromium: each field at each size
// in each state, an Input whose addon holds a disabled control, an invalid one
// with a button in each addon, and the outlined controls that aren't fields. The test bundles this file with
// esbuild. `data-control` names the box each control is in.
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { DateField } from "../../react/src/components/date-field";
import { DatePicker } from "../../react/src/components/date-picker";
import { DateRangePicker } from "../../react/src/components/daterange-picker";
import { Input, InputAddon } from "../../react/src/components/input";
import { InputOTP, InputOTPSlot } from "../../react/src/components/input-otp";
import {
  SearchBar,
  SearchBarInput,
  SearchBarInputContainer,
} from "../../react/src/components/search-bar";
import {
  Select,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";
import { TextArea } from "../../react/src/components/textarea";
import { ThemeSwitch } from "../../react/src/components/theme-switch";
import { TimeField } from "../../react/src/components/time-field";
import { ThemeProvider } from "../../react/src/hooks";

const label = "Medan";
const sizes = ["small", "medium", "large"];

const select =
  (variant) =>
  ({ size, disabled }) => (
    <Select variant={variant} size={size} disabled={disabled}>
      <SelectTrigger aria-label={label}>
        <SelectValue placeholder="Pilih" />
      </SelectTrigger>
    </Select>
  );

// Each field by its name, and whether it takes `invalid`
const fields = {
  input: { invalid: true, render: (props) => <Input {...props} /> },
  "input with addons": {
    invalid: true,
    render: (props) => (
      <Input
        {...props}
        prepend={<InputAddon>https://</InputAddon>}
        append={<InputAddon>.gov.my</InputAddon>}
      />
    ),
  },
  "input with one addon": {
    invalid: true,
    render: (props) => (
      <Input {...props} prepend={<InputAddon>https://</InputAddon>} />
    ),
  },
  textarea: { invalid: true, render: (props) => <TextArea {...props} /> },
  "date field": { invalid: true, render: (props) => <DateField {...props} /> },
  "time field": { invalid: true, render: (props) => <TimeField {...props} /> },
  otp: {
    invalid: true,
    sizes: ["medium"],
    render: ({ size: _, ...props }) => (
      <InputOTP maxLength={2} {...props}>
        <InputOTPSlot index={0} data-otp-slot />
        <InputOTPSlot index={1} data-otp-slot />
      </InputOTP>
    ),
  },
  "search bar": {
    render: ({ size, ...props }) => (
      <SearchBar size={size}>
        <SearchBarInputContainer>
          <SearchBarInput {...props} />
        </SearchBarInputContainer>
      </SearchBar>
    ),
  },
  select: { render: select("outline") },
  "date picker": { render: (props) => <DatePicker {...props} /> },
  "date range picker": { render: (props) => <DateRangePicker {...props} /> },
};

// `fieldset` is a disabled <fieldset> around a field without the prop
const states = ["enabled", "disabled", "fieldset"];

const Control = ({ name, children }) => (
  <div data-control={name} style={{ padding: 8 }}>
    {children}
  </div>
);

const Page = () => (
  <div style={{ padding: 24 }}>
    {states.map((state) => (
      <fieldset
        key={state}
        disabled={state === "fieldset"}
        style={{ display: "flex", flexWrap: "wrap" }}
      >
        {Object.entries(fields).flatMap(([kind, { render, ...field }]) =>
          (field.sizes ?? sizes).flatMap((size) =>
            (field.invalid ? ["valid", "invalid"] : ["valid"]).map((value) => (
              <Control
                key={`${kind} ${size} ${value}`}
                name={`${kind}, ${size}, ${state}, ${value}`}
              >
                {render({
                  size,
                  "aria-label": label,
                  ...(value === "invalid" && { invalid: true }),
                  ...(state === "disabled" && { disabled: true }),
                })}
              </Control>
            )),
          ),
        )}
      </fieldset>
    ))}
    <Control name="theme switch, small, enabled, valid">
      <ThemeProvider>
        <ThemeSwitch as="select" />
      </ThemeProvider>
    </Control>
    <Control name="input with a disabled control in its addon">
      <Input
        aria-label={label}
        prepend={
          <InputAddon>
            <input aria-label="Kod" disabled style={{ width: 32 }} />
          </InputAddon>
        }
        append={
          <InputAddon>
            <Input aria-label="Sambungan" disabled />
          </InputAddon>
        }
      />
    </Control>
    <Control name="invalid input with a button in each addon">
      <Input
        invalid
        aria-label={label}
        prepend={
          <InputAddon>
            <button>Pilih</button>
          </InputAddon>
        }
        append={
          <InputAddon>
            <button>Salin</button>
          </InputAddon>
        }
      />
    </Control>
    {[false, true].map((disabled) => (
      <div key={String(disabled)}>
        <Control name={`button, ${disabled ? "disabled" : "enabled"}`}>
          <Button variant="default-outline" disabled={disabled}>
            Batal
          </Button>
        </Control>
        <Control name={`ghost select, ${disabled ? "disabled" : "enabled"}`}>
          {select("ghost")({ size: "small", disabled })}
        </Control>
      </div>
    ))}
  </div>
);

createRoot(document.getElementById("root")).render(<Page />);
