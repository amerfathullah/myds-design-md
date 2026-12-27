// The page control-border.test.mjs renders in Chromium: a Checkbox, a Radio
// and a Switch of each size and state, checked and unchecked, one of each with
// a border colour of the consumer's, and DataTables with a radio column. The
// test bundles this file with esbuild. `data-control` names the box each
// control is in.
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { Checkbox } from "../../react/src/components/checkbox";
import { DataTable } from "../../react/src/components/data-table";
import { Radio, RadioButton } from "../../react/src/components/radio";
import { Toggle, ToggleThumb } from "../../react/src/components/toggle";

const sizes = ["small", "medium", "large"];
// `disabled` is the prop, on Radio too, whose button also takes its own, and
// `fieldset` a disabled <fieldset> around a control without the prop
const states = ["enabled", "disabled", "disabled button", "fieldset"];

// Each control by its name, with `className` on the part that draws the
// border
const controls = {
  checkbox: ({ checked, ...props }) => (
    <Checkbox checked={checked} aria-label="Setuju" {...props} />
  ),
  radio: ({ checked, size, disabled, disabledButton, className }) => (
    <Radio size={size} disabled={disabled} value={checked ? "a" : ""}>
      <RadioButton
        value="a"
        aria-label="Pilihan A"
        disabled={disabledButton}
        className={className}
      />
    </Radio>
  ),
  switch: ({ checked, size, disabled, className }) => (
    <Toggle size={size} disabled={disabled} checked={checked}>
      <ToggleThumb aria-label="Pemberitahuan" className={className} />
    </Toggle>
  ),
};

const people = [{ id: "a", name: "Aminah" }];
const columns = [{ id: "name", accessorKey: "name", header: "Name" }];

function Control({ name, kind, ...props }) {
  const Kind = controls[kind];
  return (
    <div data-control={name} style={{ padding: 8 }}>
      <Kind {...props} />
    </div>
  );
}

// A DataTable whose row radio is checked by a click, as DataTable takes no
// selection to start with, and then disabled, by locking its row or by a
// disabled <fieldset> around the table
function RowRadio({ checked, state }) {
  const [ready, setReady] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (checked) box.current.querySelector("tbody input").click();
    setReady(true);
  }, [checked]);
  return (
    <fieldset ref={box} disabled={ready && state === "fieldset"}>
      <DataTable
        data={people}
        columns={columns}
        selection={{
          id_by: "id",
          mode: "radio",
          enableRowSelection: !(ready && state === "disabled"),
        }}
      />
    </fieldset>
  );
}

function Page() {
  return (
    <div style={{ padding: 24 }}>
      {states.map((state) => (
        <fieldset
          key={state}
          disabled={state === "fieldset"}
          style={{ display: "flex", flexWrap: "wrap" }}
        >
          {Object.keys(controls).flatMap((kind) =>
            // Only a radio has a button apart from its group
            state === "disabled button" && kind !== "radio"
              ? []
              : sizes.flatMap((size) =>
                  [
                    ["unchecked", false],
                    ["checked", true],
                    ...(kind === "checkbox"
                      ? [["indeterminate", "indeterminate"]]
                      : []),
                  ].map(([value, checked]) => (
                    <Control
                      key={`${kind} ${size} ${value}`}
                      name={`${kind} ${size}, ${state}, ${value}`}
                      kind={kind}
                      size={size}
                      checked={checked}
                      {...(state === "disabled" && { disabled: true })}
                      {...(state === "disabled button" && {
                        disabledButton: true,
                      })}
                    />
                  )),
                ),
          )}
        </fieldset>
      ))}
      {Object.keys(controls).map((kind) => (
        <Control
          key={kind}
          name={`${kind} recoloured`}
          kind={kind}
          size="medium"
          checked={false}
          className="border-danger-600"
        />
      ))}
      {["enabled", "disabled", "fieldset"].flatMap((state) =>
        ["unchecked", "checked"].map((value) => (
          <div
            key={`${state} ${value}`}
            data-control={`row radio, ${state}, ${value}`}
          >
            <RowRadio checked={value === "checked"} state={state} />
          </div>
        )),
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
