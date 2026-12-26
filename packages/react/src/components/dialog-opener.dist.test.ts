// @vitest-environment happy-dom
//
// Each CommonJS entry of the build carries its own copy of Dialog, and the
// `import` build has another, as a second install does. A flow whose steps
// come from separate copies must still return focus to what started it
// (#537). It loads the built package, so it needs `pnpm build` first, and
// fails, rather than skips, without it.
/// <reference types="node" />
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { act, createElement as h, Fragment, useState } from "react";
import { createRoot } from "react-dom/client";
import { beforeAll, expect, test } from "vitest";

import type * as AlertDialogEntry from "./alert-dialog";
import type * as DialogEntry from "./dialog";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const dist = resolve(__dirname, "../../dist/components");
const requireFrom = createRequire(resolve(dist, "dialog.js"));

type Copy = { dialog: typeof DialogEntry; alert: typeof AlertDialogEntry };
const copies = {} as Record<"require" | "import", Copy>;
beforeAll(async () => {
  copies.require = {
    dialog: requireFrom("./dialog.js") as typeof DialogEntry,
    alert: requireFrom("./alert-dialog.js") as typeof AlertDialogEntry,
  };
  copies.import = {
    dialog: (await import(resolve(dist, "dialog.mjs"))) as typeof DialogEntry,
    alert: (await import(
      resolve(dist, "alert-dialog.mjs")
    )) as typeof AlertDialogEntry,
  };
});
test("the two builds are separate copies", () => {
  expect(copies.require.dialog.DialogBody).not.toBe(
    copies.import.dialog.DialogBody,
  );
});

const settle = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 20)));

async function press(name: string) {
  const button = [...document.querySelectorAll("button")].find(
    (element) => element.textContent === name,
  )!;
  act(() => button.focus());
  await act(async () => button.click());
  await settle();
}

test.each([
  ["require", "require"],
  ["require", "import"],
  ["import", "require"],
] as const)(
  "a Dialog (%s) that opens an AlertDialog (%s) returns focus to what started it",
  async (from, to) => {
    const D = copies[from].dialog;
    const A = copies[to].alert;
    const Page = () => {
      const [step, setStep] = useState(0);
      return h(
        Fragment,
        null,
        h("button", { onClick: () => setStep(1) }, "Start"),
        h(
          D.Dialog,
          { open: step === 1 },
          h(
            D.DialogBody,
            null,
            h(D.DialogTitle, null, "Title"),
            h(D.DialogDescription, null, "Description"),
            h("button", { onClick: () => setStep(2) }, "Next"),
          ),
        ),
        h(
          A.AlertDialog,
          { open: step === 2 },
          h(
            A.AlertDialogContent,
            null,
            h(A.AlertDialogTitle, null, "Title"),
            h(A.AlertDialogDescription, null, "Description"),
            h("button", { onClick: () => setStep(0) }, "Done"),
          ),
        ),
      );
    };
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    await act(async () => root.render(h(Page)));
    await press("Start");
    await press("Next");
    await press("Done");
    expect(document.activeElement?.textContent).toBe("Start");
    await act(async () => root.unmount());
    container.remove();
  },
);
