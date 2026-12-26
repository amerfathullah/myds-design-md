// The Selects and Dropdowns trigger-focus-return.test.mjs opens and closes:
// the React components themselves, each trigger clear of the lists the others
// open. `window.closes` lists the `data-test` of each content whose author's
// `onCloseAutoFocus` ran.
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "../../react/src/components/dropdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";
import { ThemeSwitch } from "../../react/src/components/theme-switch";
import { ThemeProvider } from "../../react/src/hooks/use-theme";

window.closes = [];

function MySelect({ name, content, ...props }) {
  return (
    <Select {...props}>
      <SelectTrigger data-test={name} aria-label={name}>
        <SelectValue placeholder="Negeri" />
      </SelectTrigger>
      <SelectContent
        {...content}
        onCloseAutoFocus={(event) => {
          window.closes.push(name);
          content?.onCloseAutoFocus?.(event);
        }}
      >
        <SelectItem value="johor">Johor</SelectItem>
        <SelectItem value="kedah">Kedah</SelectItem>
        <SelectItem value="perak">Perak</SelectItem>
      </SelectContent>
    </Select>
  );
}

function MyDropdown({ name, variant = "default-outline", content, ...props }) {
  return (
    <Dropdown {...props}>
      <DropdownTrigger asChild>
        <Button variant={variant} data-test={name}>
          Tindakan
        </Button>
      </DropdownTrigger>
      <DropdownContent
        align="start"
        {...content}
        onCloseAutoFocus={(event) => {
          window.closes.push(name);
          content?.onCloseAutoFocus?.(event);
        }}
      >
        <DropdownItem>Sunting</DropdownItem>
        <DropdownItem>Salin</DropdownItem>
        <DropdownItem>Padam</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

const prevent = (event) => event.preventDefault();

createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <div className="flex flex-col items-start gap-6 p-6">
      <button data-test="other">Lain</button>
      <MySelect name="select" />
      <MySelect name="select-multiple" multiple />
      <MySelect
        name="select-prevented"
        content={{ onCloseAutoFocus: prevent }}
      />
      <MyDropdown name="outline" />
      <MyDropdown name="fill" variant="primary-fill" />
      <MyDropdown name="non-modal" modal={false} />
      <MyDropdown
        name="non-modal-kept"
        modal={false}
        content={{ onPointerDownOutside: prevent }}
      />
      <MyDropdown
        name="dropdown-prevented"
        content={{ onCloseAutoFocus: prevent }}
      />
      <div data-test="theme-switch">
        <ThemeSwitch as="select" />
      </div>
    </div>
  </ThemeProvider>,
);
