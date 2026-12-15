// The page callout-focus.test.mjs renders in Chromium: a `dismissible`
// callout with a CalloutClose, between a "Before" and an "After" Button, as
// `window.scenario = "page"`; or as `"dialog"`, the same callout in an open
// Dialog, after an "Inside" Button and before the Dialog's own close button.
// The test bundles this file with esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import {
  Callout,
  CalloutAction,
  CalloutClose,
  CalloutContent,
  CalloutTitle,
} from "../../react/src/components/callout";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../react/src/components/dialog";

window.ready = [];

const callout = (
  <Callout variant="info" dismissible closeLabel="Dismiss">
    <CalloutTitle>Maklumat: Permohonan sedang disemak</CalloutTitle>
    <CalloutContent>Kami akan menghubungi anda.</CalloutContent>
    <CalloutAction>
      <CalloutClose>
        <Button variant="default-outline">Got it</Button>
      </CalloutClose>
    </CalloutAction>
  </Callout>
);

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  return (
    <div className="space-y-2 p-4">
      <Button variant="default-outline">Before</Button>
      {callout}
      <Button variant="default-outline">After</Button>
    </div>
  );
}

function InDialog() {
  useEffect(() => void window.ready.push("page"), []);
  return (
    <Dialog defaultOpen>
      <DialogBody>
        <DialogHeader>
          <DialogTitle>Permohonan</DialogTitle>
          <DialogDescription>Butiran permohonan anda.</DialogDescription>
        </DialogHeader>
        <DialogContent>
          <Button variant="default-outline">Inside</Button>
          {callout}
        </DialogContent>
      </DialogBody>
    </Dialog>
  );
}

createRoot(document.getElementById("root")).render(
  window.scenario === "dialog" ? <InDialog /> : <Page />,
);
