// The page data-table-pin-offsets.test.mjs renders in Chromium: 600px
// DataTables on the docs' data and columns, each in a wrapper whose
// `data-test` names it, that pin two columns to one side.
// - `left-two`: Name and Age on the left, Action on the right. Name has no
//   `size`, so TanStack sizes it 150px, but it renders at least 230px while
//   collapsed, as one of its names is longer (ADR-0012).
// - `right-two`: Age on the left, Position and Name on the right.
// - `widened`: Age and Name on the left, Action on the right. The test widens
//   Name.
// - `checkbox-right`: the selection column and Name on the right, with
//   checkbox selection.
// The test bundles this file with esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { DataTable } from "../../react/src/components/data-table";
import { Tag } from "../../react/src/components/tag";

window.ready = [];

// The docs' data and columns, as apps/docs/components/myds.tsx defines
// DataTableData and DataTableColumns
const docsData = [
  { age: 25, id: 1, name: "John Doe", position: "Software Engineer" },
  { age: 30, id: 2, name: "Jane Doe", position: "Product Manager" },
  { age: 22, id: 3, name: "Alice", position: "Designer" },
  {
    age: 35,
    id: 4,
    name: "Bob 'With A Very Long Middle Name' Smith",
    position: "Software Engineer",
  },
  { age: 28, id: 5, name: "Charlie", position: "Data Scientist" },
];

const docsColumns = [
  {
    accessorKey: "name",
    header: "Name",
    id: "name",
    meta: { expandable: true },
  },
  {
    accessorKey: "age",
    header: "Age",
    id: "age",
    meta: { expandable: false, tooltip: "Age of the employee" },
  },
  {
    accessorKey: "position",
    header: "Position",
    id: "position",
    meta: {
      expandable: true,
      sortable: true,
      tooltip: "Position of the employee",
    },
  },
  {
    cell: () => (
      <Tag variant="success" size={"small"} mode="pill">
        Success
      </Tag>
    ),
    header: "Status",
    id: "status",
  },
  {
    cell: () => <Button variant="default-outline">Edit</Button>,
    header: "Action",
    id: "action",
  },
];

const tables = {
  "left-two": { pin: { left: ["name", "age"], right: ["action"] } },
  // Wider than the others, as its pins would leave the rest less than 100px
  // in 600px, and let go (#381)
  "right-two": {
    pin: { left: ["age"], right: ["position", "name"] },
    width: 680,
  },
  widened: { pin: { left: ["age", "name"], right: ["action"] } },
  "checkbox-right": {
    pin: { right: ["_checkbox", "name"] },
    selection: { id_by: "id", mode: "checkbox" },
  },
};

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  return (
    <main style={{ padding: 16 }}>
      {Object.entries(tables).map(([id, { width = 600, ...props }]) => (
        <div key={id} data-test={id} style={{ width, marginTop: 24 }}>
          <DataTable
            aria-label={id}
            data={docsData}
            columns={docsColumns}
            {...props}
          />
        </div>
      ))}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
