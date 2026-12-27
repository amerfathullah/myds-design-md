// The page dialog-layers.test.mjs renders in Chromium, as `window.scenario`:
// `"dialog"`, a Dialog holding each part that opens in a layer of its own: a
// Select, a Dropdown, a Popover that opens another Dialog, a Tooltip and both
// date pickers, and a button that fires a toast; `"alert"`, the same in an
// AlertDialog; `"popover"`, a Popover that opens a Dialog holding a Select;
// or `"page"`, the parts with no dialog. `window.layerClass` goes to each
// layer, `window.toastDuration` to AutoToast and `window.dismissible` to the
// dialog. `window.picked` logs what was picked. The test bundles this file
// with esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../react/src/components/alert-dialog";
import { Button } from "../../react/src/components/button";
import { DatePicker } from "../../react/src/components/date-picker";
import { DateRangePicker } from "../../react/src/components/daterange-picker";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../../react/src/components/dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "../../react/src/components/dropdown";
import { Input } from "../../react/src/components/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../react/src/components/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";
import { AutoToast } from "../../react/src/components/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../react/src/components/tooltip";
import { useToast } from "../../react/src/hooks";

window.ready = [];
window.picked = [];
const pick = (what) => () => window.picked.push(what);

const layer = { className: window.layerClass };

const StateSelect = () => (
  <Select onValueChange={(value) => window.picked.push(value)}>
    <SelectTrigger aria-label="Negeri">
      <SelectValue placeholder="Pilih" />
    </SelectTrigger>
    <SelectContent {...layer}>
      <SelectItem value="johor">Johor</SelectItem>
      <SelectItem value="kedah">Kedah</SelectItem>
    </SelectContent>
  </Select>
);

// A Popover that opens a Dialog
const Filter = ({ children }) => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="default-outline">Tapis</Button>
    </PopoverTrigger>
    <PopoverContent data-test="popover" {...layer}>
      <Button variant="default-outline" onClick={pick("popover")}>
        Guna
      </Button>
      <Dialog>
        <DialogTrigger>
          <Button variant="default-outline">Lagi</Button>
        </DialogTrigger>
        <DialogBody data-test="inner">
          <DialogContent className="h-[400px] py-6">
            <DialogTitle>Tapisan lain</DialogTitle>
            {children}
          </DialogContent>
        </DialogBody>
      </Dialog>
    </PopoverContent>
  </Popover>
);

function Parts() {
  const { toast } = useToast();
  return (
    <div className="flex flex-col items-start gap-2">
      <Input aria-label="Nama" />
      <StateSelect />
      <Dropdown>
        <DropdownTrigger asChild>
          <Button variant="default-outline">Menu</Button>
        </DropdownTrigger>
        <DropdownContent {...layer}>
          <DropdownItem onSelect={pick("menu")}>Padam</DropdownItem>
        </DropdownContent>
      </Dropdown>
      <Filter />
      <Tooltip>
        <TooltipTrigger>Bantuan</TooltipTrigger>
        <TooltipContent data-test="tooltip" {...layer}>
          Petua
        </TooltipContent>
      </Tooltip>
      <div data-test="date">
        <DatePicker onValueChange={pick("date")} />
      </div>
      <div data-test="range">
        <DateRangePicker onValueChange={pick("range")} />
      </div>
      <Button
        onClick={() =>
          toast({ variant: "error", title: "Ralat: Tidak disimpan" })
        }
      >
        Simpan
      </Button>
    </div>
  );
}

const open = <Button variant="default-outline">Buka</Button>;

const scenarios = {
  dialog: () => (
    <Dialog>
      <DialogTrigger>{open}</DialogTrigger>
      <DialogBody data-test="outer" dismissible={window.dismissible ?? true}>
        <DialogContent className="py-6">
          <DialogTitle>Butiran</DialogTitle>
          <Parts />
        </DialogContent>
      </DialogBody>
    </Dialog>
  ),
  alert: () => (
    <AlertDialog>
      <AlertDialogTrigger>{open}</AlertDialogTrigger>
      <AlertDialogContent data-test="outer">
        <AlertDialogTitle>Butiran</AlertDialogTitle>
        <Parts />
      </AlertDialogContent>
    </AlertDialog>
  ),
  popover: () => (
    <div className="pt-[200px] pl-[380px]">
      <Filter>
        <StateSelect />
      </Filter>
    </div>
  ),
  page: Parts,
};

function Page() {
  // AutoToast listens for toasts in its own effect, which runs before this one
  useEffect(() => void window.ready.push("page"), []);
  const Scenario = scenarios[window.scenario];
  return (
    <>
      <AutoToast duration={window.toastDuration ?? Infinity} />
      <Scenario />
    </>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
