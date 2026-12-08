// The page data-table.test.mjs's pinned-column tests render in Chromium: an
// app's own sticky bar at `z-10`, then four DataTables with 14 rows. "tall",
// "narrow" and "unlimited" have checkbox selection and pin the selection
// column and Name on the left, and Action on the right. "tall" is
// height-limited (`max-h-[260px]`) and logs its selection to
// `window.selected`. "narrow" is the same in a 420px box, so it scrolls
// sideways too. "unlimited" has no height limit. "radio" is height-limited,
// pins nothing and has radio selection, whose native inputs are positioned.
// The test bundles this file with esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { DataTable } from "../../react/src/components/data-table";

window.ready = [];
window.selected = [];

const positions = [
  "Software Engineer",
  "Product Manager",
  "Designer",
  "Data Scientist",
];
const people = Array.from({ length: 14 }, (_, index) => ({
  id: `p${index + 1}`,
  name: `Person ${index + 1}`,
  age: 20 + index,
  position: positions[index % positions.length],
}));

// Name sorts and widens, Age has a tooltip, Position sorts and widens, and
// Action holds a button in each row
const columns = [
  {
    id: "name",
    accessorKey: "name",
    header: "Name",
    meta: { sortable: true, expandable: true },
  },
  {
    id: "age",
    accessorKey: "age",
    header: "Age",
    meta: { tooltip: "Umur dalam tahun" },
  },
  {
    id: "position",
    accessorKey: "position",
    header: "Position",
    meta: { sortable: true, expandable: true },
  },
  {
    id: "action",
    header: "Action",
    cell: ({ row }) => (
      <Button type="button" size="small" variant="default-outline">
        Edit {row.original.name}
      </Button>
    ),
  },
];

const pin = { left: ["_checkbox", "name"], right: ["action"] };

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  return (
    <>
      <div
        data-test="bar"
        className="bg-bg-black-900 sticky top-0 z-10 h-12 w-full"
      />
      <main style={{ padding: 16 }}>
        <div data-test="tall" style={{ width: 760 }}>
          <DataTable
            className="max-h-[260px]"
            columns={columns}
            data={people}
            pin={pin}
            selection={{
              id_by: "id",
              mode: "checkbox",
              onSelectionChange: (ids) => {
                window.selected = ids;
              },
            }}
          />
        </div>
        <div data-test="narrow" style={{ width: 420, marginTop: 24 }}>
          <DataTable
            className="max-h-[260px]"
            columns={columns}
            data={people}
            pin={pin}
            selection={{ id_by: "id", mode: "checkbox" }}
          />
        </div>
        <div data-test="radio" style={{ width: 760, marginTop: 24 }}>
          <DataTable
            className="max-h-[260px]"
            columns={columns}
            data={people}
            selection={{ id_by: "id", mode: "radio" }}
          />
        </div>
        <div data-test="unlimited" style={{ width: 760, marginTop: 24 }}>
          <DataTable
            columns={columns}
            data={people}
            pin={pin}
            selection={{ id_by: "id", mode: "checkbox" }}
          />
        </div>
        {/* Room to scroll the last table under the bar */}
        <div style={{ height: 1200 }} />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
