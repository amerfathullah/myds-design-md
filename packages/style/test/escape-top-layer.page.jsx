// The page escape-top-layer.test.mjs renders in Chromium: a layer that opens
// over another. The `under` query parameter picks the one below, a "dialog"
// or a "toast", and `top` the one that opens over it: a "dropdown", "select",
// "popover", "date-picker" or "dialog". `data-test` marks what opens each,
// `under` and `top`. `window.layers()` says which are open.
// `window.busyAfter(event)` keeps the page busy for 300ms straight after the
// next `event` on the page has opened a layer, as a slow device would be.
// `window.act` is React's. The test bundles this file with esbuild, once for
// each React it supports.
import * as React from "react";
import { createRoot } from "react-dom/client";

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
import { useToast } from "../../react/src/hooks";

const params = new URLSearchParams(location.search);

window.reactVersion = React.version;
window.act = React.act;
window.ready = false;

const layer = (name, trigger, children) => (
  <Dialog>
    <DialogTrigger>{trigger}</DialogTrigger>
    <DialogBody data-layer={name}>
      <DialogHeader>
        <DialogTitle>{name}</DialogTitle>
      </DialogHeader>
      <DialogContent>
        <DialogDescription>Layer {name}</DialogDescription>
        {children}
      </DialogContent>
    </DialogBody>
  </Dialog>
);

const top = {
  dropdown: () => (
    <Dropdown>
      <DropdownTrigger asChild>
        <button data-test="top">Menu</button>
      </DropdownTrigger>
      <DropdownContent data-layer="top">
        <DropdownItem>One</DropdownItem>
        <DropdownItem>Two</DropdownItem>
      </DropdownContent>
    </Dropdown>
  ),
  select: () => (
    <Select defaultValue="one">
      <SelectTrigger data-test="top" aria-label="Pick">
        <SelectValue />
      </SelectTrigger>
      <SelectContent data-layer="top">
        <SelectItem value="one">One</SelectItem>
        <SelectItem value="two">Two</SelectItem>
      </SelectContent>
    </Select>
  ),
  popover: () => (
    <Popover>
      <PopoverTrigger data-test="top">More</PopoverTrigger>
      <PopoverContent data-layer="top" aria-label="More">
        <button>Inside</button>
      </PopoverContent>
    </Popover>
  ),
  "date-picker": () => <DatePicker aria-label="Date" />,
  dialog: () => layer("top", <button data-test="top">Confirm</button>),
}[params.get("top")]();

function Page() {
  const { toast } = useToast();
  React.useEffect(() => void (window.ready = true), []);
  if (params.get("under") === "dialog")
    return layer("under", <button data-test="under">Open</button>, top);
  return (
    <>
      <AutoToast />
      <button
        data-test="under"
        onClick={() =>
          toast({ variant: "success", title: "Saved", duration: 600_000 })
        }
      >
        Save
      </button>
      {top}
    </>
  );
}

const isOpen = (selector) =>
  document.querySelector(`${selector}[data-state=open]`) !== null;
window.layers = () => ({
  under: isOpen(
    params.get("under") === "dialog"
      ? "[data-layer=under]"
      : "[data-swipe-direction]",
  ),
  // The date picker's popover takes no props of ours
  top: isOpen(
    params.get("top") === "date-picker" ? "[role=dialog]" : "[data-layer=top]",
  ),
});

window.busyAfter = (event) =>
  addEventListener(
    event,
    () => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        const start = performance.now();
        while (performance.now() - start < 300);
      };
      port2.postMessage(null);
    },
    { capture: true, once: true },
  );

const root = createRoot(document.getElementById("root"));
if (params.has("act")) {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  React.act(() => root.render(<Page />));
} else root.render(<Page />);
