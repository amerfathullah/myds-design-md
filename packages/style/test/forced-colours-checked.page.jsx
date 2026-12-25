// The page forced-colours-checked.test.mjs renders in Chromium: a Radio and a
// Switch of each size, enabled, disabled and in a disabled fieldset, and two
// DataTables with a radio column. The test bundles this file with esbuild.
// `data-control` names the box each control is in. `window.show` checks every
// Radio and Switch, or none, and says whether the second table is locked, so
// that its row can't be selected.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { DataTable } from "../../react/src/components/data-table";
import { Radio, RadioButton } from "../../react/src/components/radio";
import { Toggle, ToggleThumb } from "../../react/src/components/toggle";

const sizes = ["small", "medium", "large"];
const states = ["enabled", "disabled", "fieldset"];
const people = [{ id: "a", name: "Aminah" }];
const columns = [{ id: "name", accessorKey: "name", header: "Name" }];

function Page({ checked, locked }) {
  return (
    <div style={{ padding: 24 }}>
      {states.map((state) => (
        <fieldset
          key={state}
          disabled={state === "fieldset"}
          style={{ display: "flex", gap: 24, padding: 12 }}
        >
          {sizes.map((size) => (
            <div key={size} style={{ display: "flex", gap: 24 }}>
              <div data-control={`radio ${size} ${state}`}>
                <Radio
                  size={size}
                  disabled={state === "disabled"}
                  value={checked ? "a" : ""}
                >
                  <RadioButton value="a" aria-label="Pilihan A" />
                </Radio>
              </div>
              <div data-control={`switch ${size} ${state}`}>
                <Toggle
                  size={size}
                  disabled={state === "disabled"}
                  checked={checked}
                >
                  <ToggleThumb aria-label="Pemberitahuan" />
                </Toggle>
              </div>
            </div>
          ))}
        </fieldset>
      ))}
      {["enabled", "disabled"].map((state) => (
        <div key={state} data-control={`table ${state}`}>
          <DataTable
            data={people}
            columns={columns}
            selection={{
              id_by: "id",
              mode: "radio",
              enableRowSelection: state === "enabled" || !locked,
            }}
          />
        </div>
      ))}
    </div>
  );
}

const root = createRoot(document.getElementById("root"));
window.show = (props) => flushSync(() => root.render(<Page {...props} />));
window.show({ checked: false, locked: true });
