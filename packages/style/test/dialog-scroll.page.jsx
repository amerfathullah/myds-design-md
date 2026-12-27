// The page dialog-scroll.test.mjs renders in Chromium, as `window.scenario`:
// `"dialog"`, a Dialog with a header, a text, a field and four stacked
// actions; `"alert"`, an AlertDialog with a long message; `"long"`, a Dialog
// whose text is taller than any window, with its only controls after it, in a
// footer that's `static`, so that it scrolls away (#569);
// `"cancel"`, the same with `autoFocus` on Cancel; or `"short"`, a Dialog of
// two lines without padding, shorter than its close cross needs.
// `window.className` goes to the dialog. The page behind is taller than the window. The test bundles this
// file with esbuild.
import { useEffect } from "react";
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

window.ready = [];

const Open = <Button variant="default-outline">Open</Button>;
const message = "Tindakan ini tidak boleh dibatalkan. ";

const scenarios = {
  dialog: () => (
    <Dialog>
      <DialogTrigger>{Open}</DialogTrigger>
      <DialogBody className={window.className}>
        <DialogHeader border>
          <DialogTitle>Padam draf ini?</DialogTitle>
        </DialogHeader>
        <DialogContent>
          <Input aria-label="Sebab" />
          <DialogDescription>{message.repeat(3)}</DialogDescription>
        </DialogContent>
        <DialogFooter
          action={<Button variant="default-ghost">Lapor kejadian</Button>}
        >
          <Button variant="default-outline">Batal</Button>
          <Button variant="danger-fill">Ya, teruskan</Button>
        </DialogFooter>
      </DialogBody>
    </Dialog>
  ),
  alert: () => (
    <AlertDialog variant="warning">
      <AlertDialogTrigger>{Open}</AlertDialogTrigger>
      <AlertDialogContent className={window.className}>
        <AlertDialogTitle>Amaran: Tetapan akan berubah</AlertDialogTitle>
        <AlertDialogDescription>{message.repeat(6)}</AlertDialogDescription>
        <AlertDialogAction>
          <Button variant="default-outline">Kembali</Button>
          <Button variant="primary-fill">Ya, teruskan</Button>
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  ),
  long: ({ cancel = false }) => (
    <Dialog>
      <DialogTrigger>{Open}</DialogTrigger>
      <DialogBody className={window.className}>
        <DialogHeader>
          <DialogTitle>Terma</DialogTitle>
        </DialogHeader>
        <DialogContent>
          <DialogDescription>{message.repeat(200)}</DialogDescription>
        </DialogContent>
        <DialogFooter className="static">
          <Button variant="primary-fill">Setuju</Button>
          <Button variant="default-outline" autoFocus={cancel}>
            Batal
          </Button>
        </DialogFooter>
      </DialogBody>
    </Dialog>
  ),
};
scenarios.short = () => (
  <Dialog>
    <DialogTrigger>{Open}</DialogTrigger>
    <DialogBody className={window.className}>
      <DialogContent>
        <DialogTitle>Disimpan</DialogTitle>
        <DialogDescription>Perubahan anda disimpan.</DialogDescription>
      </DialogContent>
    </DialogBody>
  </Dialog>
);
scenarios.cancel = () => scenarios.long({ cancel: true });

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  const Scenario = scenarios[window.scenario];
  return (
    <div className="h-[3000px] p-4">
      <Scenario />
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
