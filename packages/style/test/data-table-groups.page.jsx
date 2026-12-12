// The page data-table-groups.test.mjs renders in Chromium: 600px DataTables
// with grouped columns and pinned columns (#296), each in a wrapper whose
// `data-test` names it, after a button the test starts tabbing from. The
// columns are the docs' grouped columns (apps/docs/components/myds.tsx's
// DataTableGroupedColumns): Employee over Name, Age and Position, and
// Application over Status and Action. The rows are Storybook GroupedHeader's,
// whose names fit Name's size, so pins wider than their sizes (#288) don't
// come into it.
// - `two-level`: checkbox selection, the selection column, Name and Age on
//   the left and Action on the right.
// - `three-level`: the same columns under a Staff group, with Action outside
//   it, and `two-level`'s pins.
// - `three-level-split`: `three-level` with Status and Action on the right,
//   so Staff splits into three parts.
// - `footer`: `two-level` with a footer on every column and group.
// - `group-tooltip`: a tooltip on Application, and Name and Age on the left,
//   on the docs' rows, whose long name widens Name: on main, the Employee
//   cell then covered the trigger.
// - `split-tooltip`: a tooltip on Employee, Name on the left and Position on
//   the right, so pinning splits Employee into three parts.
// The test bundles this file with esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { DataTable } from "../../react/src/components/data-table";
import { Tag } from "../../react/src/components/tag";

window.ready = [];

// The docs' rows (apps/docs/components/myds.tsx's DataTableData), whose
// long name widens Name past its size
const docsRows = [
  { id: 1, name: "John Doe", age: 25, position: "Software Engineer" },
  { id: 2, name: "Jane Doe", age: 30, position: "Product Manager" },
  { id: 3, name: "Alice", age: 22, position: "Designer" },
  {
    id: 4,
    name: "Bob 'With A Very Long Middle Name' Smith",
    age: 35,
    position: "Software Engineer",
  },
  { id: 5, name: "Charlie", age: 28, position: "Data Scientist" },
];

const rows = [
  { id: 1, name: "John Doe", age: 25, position: "Software Engineer" },
  { id: 2, name: "Jane Doe", age: 30, position: "Product Manager" },
  { id: 3, name: "Alice", age: 22, position: "Designer" },
  { id: 4, name: "Bob", age: 35, position: "Software Engineer" },
  { id: 5, name: "Charlie", age: 28, position: "Data Scientist" },
];

// The docs' grouped columns. `footer` gives every column and group a footer;
// `employee` and `application` are the groups' `meta`.
const groupedColumns = ({ footer = false, employee, application } = {}) => {
  const footers = (text) => (footer ? { footer: `${text} total` } : {});
  return [
    {
      id: "employee",
      header: "Employee",
      ...footers("Employee"),
      ...(employee ? { meta: employee } : {}),
      columns: [
        {
          id: "name",
          header: "Name",
          accessorKey: "name",
          size: 180,
          meta: { expandable: true },
          ...footers("Name"),
        },
        {
          id: "age",
          header: "Age",
          accessorKey: "age",
          meta: { expandable: false },
          ...footers("Age"),
        },
        {
          id: "position",
          header: "Position",
          accessorKey: "position",
          meta: { expandable: true },
          ...footers("Position"),
        },
      ],
    },
    {
      id: "application",
      header: "Application",
      ...footers("Application"),
      ...(application ? { meta: application } : {}),
      columns: [
        {
          id: "status",
          header: "Status",
          cell: () => (
            <Tag variant="success" size={"small"} mode="pill">
              Success
            </Tag>
          ),
          ...footers("Status"),
        },
        {
          id: "action",
          header: "Action",
          cell: () => <Button variant="default-outline">Edit</Button>,
          ...footers("Action"),
        },
      ],
    },
  ];
};

const [employee, application] = groupedColumns();
const threeLevelColumns = [
  {
    id: "staff",
    header: "Staff",
    columns: [employee, { ...application, columns: [application.columns[0]] }],
  },
  application.columns[1],
];

const selection = { id_by: "id", mode: "checkbox" };
const tables = {
  "two-level": {
    columns: groupedColumns(),
    selection,
    pin: { left: ["_checkbox", "name", "age"], right: ["action"] },
  },
  "three-level": {
    columns: threeLevelColumns,
    selection,
    pin: { left: ["_checkbox", "name", "age"], right: ["action"] },
  },
  "three-level-split": {
    columns: threeLevelColumns,
    selection,
    pin: { left: ["_checkbox", "name", "age"], right: ["status", "action"] },
  },
  footer: {
    columns: groupedColumns({ footer: true }),
    selection,
    pin: { left: ["_checkbox", "name", "age"], right: ["action"] },
  },
  "group-tooltip": {
    data: docsRows,
    columns: groupedColumns({
      application: { tooltip: "Maklumat permohonan" },
    }),
    pin: { left: ["name", "age"] },
  },
  "split-tooltip": {
    columns: groupedColumns({ employee: { tooltip: "Maklumat pekerja" } }),
    pin: { left: ["name"], right: ["position"] },
  },
};

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  return (
    <main style={{ padding: 16 }}>
      {Object.entries(tables).map(([id, props]) => (
        <div key={id} style={{ marginTop: 24 }}>
          <button type="button" data-test={`${id}-before`}>
            Before {id}
          </button>
          <div data-test={id} style={{ width: 600 }}>
            <DataTable aria-label={id} data={rows} {...props} />
          </div>
        </div>
      ))}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
