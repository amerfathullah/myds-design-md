// The page tooltip-form.test.mjs renders in Chromium: one form holding a text
// field, then each kind of tooltip trigger, then the form's own submit
// button, "Hantar" (`data-test="submit"`). The triggers come before the
// submit button, so if one were a submit button it would be the form's
// default button. The form lays its parts out apart, so no trigger's hit area
// covers another's. They are:
// - "Maklumat": a bare TooltipTrigger, with no `type`;
// - "Maklumat jadual": a TableTooltip;
// - "Maklumat umur": the tooltip trigger DataTable puts in a column header
//   with `meta.tooltip`.
// The form logs its submits to `window.submits`, by their submitter's
// `data-test` or name, and cancels them. The test bundles this file with
// esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import { DataTable } from "../../react/src/components/data-table";
import { TableTooltip } from "../../react/src/components/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../react/src/components/tooltip";

window.ready = [];
window.submits = [];

const columns = [
  {
    id: "age",
    header: "Umur",
    accessorKey: "age",
    meta: { tooltip: "Umur dalam tahun", tooltipLabel: "Maklumat umur" },
  },
];

function Page() {
  useEffect(() => {
    window.ready.push("page");
  }, []);
  return (
    <main style={{ padding: 16 }}>
      <form
        style={{ display: "grid", gap: 16, justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          const { submitter } = event.nativeEvent;
          window.submits.push(
            submitter
              ? (submitter.dataset.test ?? submitter.getAttribute("aria-label"))
              : null,
          );
        }}
      >
        <input type="text" aria-label="Catatan" />
        <Tooltip>
          <TooltipTrigger aria-label="Maklumat">?</TooltipTrigger>
          <TooltipContent>Maklumat lanjut</TooltipContent>
        </Tooltip>
        <TableTooltip aria-label="Maklumat jadual">
          Maklumat lanjut
        </TableTooltip>
        <DataTable columns={columns} data={[{ id: "a", age: 41 }]} />
        <button type="submit" data-test="submit">
          Hantar
        </button>
      </form>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
