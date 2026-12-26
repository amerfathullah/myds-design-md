// The Selects and Dropdowns trigger-focus-return.test.mjs opens and closes:
// the React components themselves, each trigger clear of the lists the others
// open. `window.closes` lists the `data-test` of each content whose author's
// `onCloseAutoFocus` ran. The controls on the right are what a press outside a
// list lands on: `window.clicks` lists the `data-test` of each one clicked.
import { useState } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../react/src/components/dialog";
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
import {
  ToastClose,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
} from "../../react/src/components/toast";
import { ThemeProvider } from "../../react/src/hooks/use-theme";

window.closes = [];
window.clicks = [];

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

const log = (event) => window.clicks.push(event.currentTarget.dataset.test);

// The controls a press lands on, clear of every list and of each other
function Controls() {
  const [dialog, setDialog] = useState(false);
  const [toast, setToast] = useState(false);
  return (
    <div className="fixed top-6 right-6 flex flex-col items-end gap-10">
      <a data-test="link" href="#followed" onClick={log}>
        Pautan
      </a>
      <button data-test="button" onClick={log}>
        Hantar
      </button>
      <label data-test="label">
        <input type="checkbox" data-test="checkbox" onChange={log} /> Setuju
      </label>
      <input data-test="field" aria-label="Nama" className="w-32" />
      <button data-test="kept" className="pointer-events-auto" onClick={log}>
        Bantuan
      </button>
      <button data-test="show-dialog" onClick={() => setDialog(true)}>
        Dialog
      </button>
      <button data-test="show-toast" onClick={() => setToast(true)}>
        Toast
      </button>
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogBody>
          <DialogHeader>
            <DialogTitle>Permohonan</DialogTitle>
          </DialogHeader>
          <DialogContent>
            <div className="flex h-60 items-start justify-between">
              <MySelect name="select-in-dialog" />
              <button data-test="dialog-button" onClick={log}>
                Simpan
              </button>
            </div>
          </DialogContent>
        </DialogBody>
      </Dialog>
      <ToastProvider duration={Infinity}>
        <ToastRoot variant="message" open={toast} onOpenChange={setToast}>
          <ToastTitle>Disimpan</ToastTitle>
          <ToastClose data-test="toast-close" onClick={log} />
        </ToastRoot>
        <ToastViewport className="right-6 bottom-24" />
      </ToastProvider>
    </div>
  );
}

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
      <Controls />
    </div>
  </ThemeProvider>,
);
