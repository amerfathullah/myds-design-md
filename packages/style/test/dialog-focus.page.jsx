// The page dialog-focus.test.mjs renders in Chromium, as `window.scenario`:
// `"triggers"`, a Dialog with three DialogTriggers a screen and a half apart;
// `"locked"`, the same with `dismissible={false}`; `"menu"`, a Dialog opened
// from a Dropdown item; `"rows"`, a Dialog that deletes the row whose button
// opened it; or `"date-picker"`, a DatePicker. `window.calls` lists each
// `onDismiss`.
// The test bundles this file with esbuild.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { DatePicker } from "../../react/src/components/date-picker";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../react/src/components/dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "../../react/src/components/dropdown";

window.ready = [];
window.calls = [];

const Body = ({ children, ...props }) => (
  <DialogBody {...props} onDismiss={() => window.calls.push("dismiss")}>
    <DialogHeader>
      <DialogTitle>Padam draf ini?</DialogTitle>
      <DialogDescription>
        Tindakan ini tidak boleh dibatalkan.
      </DialogDescription>
    </DialogHeader>
    <DialogContent className="flex gap-2 pb-6">
      <Button variant="default-outline">First</Button>
      <Button variant="default-outline">Second</Button>
      {children}
    </DialogContent>
  </DialogBody>
);

const Triggers = (props) => (
  <Dialog>
    {[1, 2, 3].map((n) => (
      <div key={n} style={{ height: "150vh" }}>
        <DialogTrigger>
          <Button variant="default-outline">Open {n}</Button>
        </DialogTrigger>
      </div>
    ))}
    <Body {...props} />
  </Dialog>
);

function Menu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Dropdown>
        <DropdownTrigger asChild>
          <Button variant="default-outline">Menu</Button>
        </DropdownTrigger>
        <DropdownContent>
          <DropdownItem onSelect={() => setOpen(true)}>Delete</DropdownItem>
        </DropdownContent>
      </Dropdown>
      <Button variant="default-outline">After</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Body />
      </Dialog>
    </>
  );
}

function Rows() {
  const [rows, setRows] = useState([1, 2]);
  const [row, setRow] = useState();
  const remove = () => {
    setRows(rows.filter((n) => n !== row));
    setRow(undefined);
  };
  return (
    <>
      {rows.map((n) => (
        <Button key={n} variant="default-outline" onClick={() => setRow(n)}>
          Delete {n}
        </Button>
      ))}
      <Dialog open={!!row} onOpenChange={() => setRow(undefined)}>
        <Body>
          <Button onClick={remove}>Confirm</Button>
        </Body>
      </Dialog>
    </>
  );
}

const scenarios = {
  triggers: <Triggers />,
  locked: <Triggers dismissible={false} />,
  menu: <Menu />,
  rows: <Rows />,
  "date-picker": <DatePicker aria-label="Tarikh" />,
};

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  return <div className="p-4">{scenarios[window.scenario]}</div>;
}

createRoot(document.getElementById("root")).render(<Page />);
