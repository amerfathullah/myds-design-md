// The page dialog-sticky.test.mjs renders in Chromium: a Dialog, open or
// opened by its trigger, with a header, fields and a footer of three actions.
// `window.options` changes it: see `Options` below. The page behind is taller
// than the window. The test bundles this file with esbuild.
import { useState } from "react";
import { createRoot } from "react-dom/client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../react/src/components/alert-dialog";
import { Button } from "../../react/src/components/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../react/src/components/dialog";
import { Input } from "../../react/src/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";

/**
 * @typedef {object} Options
 * @property {number} [fields] How many fields the dialog has
 * @property {boolean} [border] `border` on the header and the footer
 * @property {string} [title] The header's title
 * @property {string} [body] DialogBody's `className`
 * @property {string} [header] DialogHeader's `className`
 * @property {string} [footer] DialogFooter's `className`
 * @property {number} [text] How tall a text comes before the fields, in px
 * @property {number} [autoFocus] The field that has `autoFocus`
 * @property {boolean} [wrapped] A `<form>` holds all three parts
 * @property {boolean} [select] A Select comes before the fields
 * @property {boolean} [alert] An AlertDialog instead
 */
/** @type {Options} */
const {
  fields = 14,
  border = false,
  title = "Kemas kini profil",
  body,
  header,
  footer,
  text = 0,
  autoFocus,
  wrapped = false,
  select = false,
  alert = false,
} = window.options;

const Open = <Button variant="default-outline">Open</Button>;

const Fields = () =>
  Array.from({ length: fields }, (_, n) => (
    <div key={n} className="py-2">
      <Input aria-label={`Medan ${n + 1}`} autoFocus={n + 1 === autoFocus} />
    </div>
  ));

const actions = (
  <>
    <Button variant="default-outline">Batal</Button>
    <Button variant="primary-fill">Simpan</Button>
  </>
);

function LongDialog() {
  const [name, setName] = useState(title);
  window.setTitle = setName;
  const parts = (
    <>
      <DialogHeader border={border} className={header}>
        <DialogTitle>{name}</DialogTitle>
      </DialogHeader>
      <DialogContent>
        {text > 0 && (
          <DialogDescription style={{ height: text }}>Arahan</DialogDescription>
        )}
        {select && (
          <Select>
            <SelectTrigger aria-label="Negeri">
              <SelectValue placeholder="Pilih" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }, (_, n) => (
                <SelectItem key={n} value={`${n}`}>{`Negeri ${n}`}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Fields />
      </DialogContent>
      <DialogFooter
        border={border}
        className={footer}
        action={<Button variant="default-ghost">Padam</Button>}
      >
        {actions}
      </DialogFooter>
    </>
  );
  return (
    <Dialog>
      <DialogTrigger>{Open}</DialogTrigger>
      <DialogBody className={body} aria-describedby={undefined}>
        {wrapped ? <form className="w-full">{parts}</form> : parts}
      </DialogBody>
    </Dialog>
  );
}

const LongAlert = () => (
  <AlertDialog>
    <AlertDialogTrigger>{Open}</AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogTitle>{title}</AlertDialogTitle>
      <AlertDialogDescription>
        {"Tindakan ini tidak boleh dibatalkan. ".repeat(200)}
      </AlertDialogDescription>
      <AlertDialogAction>{actions}</AlertDialogAction>
    </AlertDialogContent>
  </AlertDialog>
);

createRoot(document.getElementById("root")).render(
  <div className="h-[3000px] p-4">
    {alert ? <LongAlert /> : <LongDialog />}
  </div>,
);
