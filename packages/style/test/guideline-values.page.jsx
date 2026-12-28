// The page guideline-values.test.mjs renders in Chromium, as
// `window.scenario`: `"controls"`, every size of Button with an icon and of
// Tag; `"dialog"`, `"large"` or `"alert"`, an open Dialog, a `large` one or an
// AlertDialog; `"toasts"`, a ToastViewport that shows a toast of
// `window.text`, which the page's button closes; `"search"`, a SearchBar with
// `window.results` results; or `"table"`, a DataTable that sorts by two
// columns. `window.className` goes to the dialog, or to the results list. The
// test bundles this file with esbuild.
import { useState } from "react";
import { createRoot } from "react-dom/client";

import { PlusIcon } from "../../react/src/icons/plus";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from "../../react/src/components/alert-dialog";
import { Button, ButtonIcon } from "../../react/src/components/button";
import { DataTable } from "../../react/src/components/data-table";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../../react/src/components/dialog";
import {
  SearchBar,
  SearchBarInput,
  SearchBarInputContainer,
  SearchBarResults,
  SearchBarResultsItem,
  SearchBarResultsList,
} from "../../react/src/components/search-bar";
import { Tag } from "../../react/src/components/tag";
import {
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
} from "../../react/src/components/toast";

const { className, results, scenario, text } = window;
const sizes = ["small", "medium", "large"];

const OpenDialog = ({ size }) => (
  <Dialog defaultOpen>
    <DialogBody size={size} className={className}>
      <DialogTitle>Butiran anda</DialogTitle>
      <DialogContent>
        <DialogDescription>{"Isi borang ini. ".repeat(40)}</DialogDescription>
      </DialogContent>
    </DialogBody>
  </Dialog>
);

const Toasts = () => {
  const [open, setOpen] = useState(true);
  return (
    <ToastProvider>
      <button onClick={() => setOpen(false)}>Tutup</button>
      <ToastRoot variant="message" open={open} duration={Infinity}>
        <ToastTitle>{text}</ToastTitle>
      </ToastRoot>
      <ToastViewport />
    </ToastProvider>
  );
};

const columns = ["nama", "umur", "negeri"].map((accessorKey) => ({
  accessorKey,
  header: accessorKey,
  meta: { sortable: true },
}));
const data = [
  { nama: "Aminah", umur: 40, negeri: "Perak" },
  { nama: "Badrul", umur: 30, negeri: "Kedah" },
];

const scenarios = {
  controls: () =>
    sizes.map((size) => (
      <div key={size} data-size={size}>
        <Button size={size}>
          <ButtonIcon>
            <PlusIcon />
          </ButtonIcon>
          Tambah
        </Button>
        <Button size={size} iconOnly aria-label="Tambah">
          <ButtonIcon>
            <PlusIcon />
          </ButtonIcon>
        </Button>
        <Tag size={size} mode="default">
          Baharu
        </Tag>
      </div>
    )),
  dialog: () => <OpenDialog />,
  large: () => <OpenDialog size="large" />,
  alert: () => (
    <AlertDialog defaultOpen>
      <AlertDialogContent className={className}>
        <AlertDialogTitle>{"Padam draf ini? ".repeat(20)}</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>
  ),
  toasts: Toasts,
  search: () => (
    <SearchBar>
      <SearchBarInputContainer>
        <SearchBarInput aria-label="Cari" />
      </SearchBarInputContainer>
      <SearchBarResults open>
        <SearchBarResultsList className={className}>
          {Array.from({ length: results }, (_, index) => (
            <SearchBarResultsItem key={index} value={`Hasil ${index}`}>
              Hasil {index}
            </SearchBarResultsItem>
          ))}
        </SearchBarResultsList>
      </SearchBarResults>
    </SearchBar>
  ),
  table: () => <DataTable aria-label="Pemohon" columns={columns} data={data} />,
};

const Scenario = scenarios[scenario];
createRoot(document.getElementById("root")).render(<Scenario />);
