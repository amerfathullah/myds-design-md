// The page data-table-pin-room.test.mjs renders in Chromium, as
// `window.scenario`:
// - "docs": the docs' Pinned Columns preview, Name pinned left and Action
//   right.
// - "long": the same, with one name 119 characters long.
// - "groups": the same columns under group headers, with footers.
// - "nested": the docs' table, with a 600px wide DataTable of the same
//   columns in Status's first cell.
// - "plain": a Table whose author makes its first and last cells sticky.
// 2000px of space follows, so the page scrolls too. The test bundles this
// file with esbuild.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { DataTable } from "../../react/src/components/data-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../react/src/components/table";
import { Tag } from "../../react/src/components/tag";

window.ready = [];

const longName = "Pemohon Dengan Nama Yang Sangat Panjang ".repeat(3).trim();

const people = (name) => [
  { id: 1, name: "John Doe", age: 25, position: "Software Engineer" },
  { id: 2, name: "Jane Doe", age: 30, position: "Product Manager" },
  { id: 3, name, age: 35, position: "Software Engineer" },
];
const bob = "Bob 'With A Very Long Middle Name' Smith";

const columns = [
  {
    accessorKey: "name",
    header: "Name",
    id: "name",
    footer: "Total",
    meta: { expandable: true },
  },
  {
    accessorKey: "age",
    header: "Age",
    id: "age",
    meta: { tooltip: "Age of the employee" },
  },
  {
    accessorKey: "position",
    header: "Position",
    id: "position",
    meta: { expandable: true, sortable: true },
  },
  {
    cell: () => (
      <Tag variant="success" size="small" mode="pill">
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
    footer: "End",
  },
];

const groupedColumns = [
  { id: "employee", header: "Employee", columns: columns.slice(0, 3) },
  { id: "application", header: "Application", columns: columns.slice(3) },
];

const Docs = (props) => (
  <DataTable
    aria-label="Senarai pekerja"
    data={people(bob)}
    columns={columns}
    pin={{ left: ["name"], right: ["action"] }}
    {...props}
  />
);

const nestedColumns = columns.map((column) =>
  column.id === "status"
    ? {
        ...column,
        cell: ({ row }) =>
          row.index === 0 && (
            <div data-test="inner" style={{ width: 600 }}>
              <Docs aria-label="Dalam" />
            </div>
          ),
      }
    : column,
);

const Plain = () => (
  <Table aria-label="Biasa" style={{ width: 900 }}>
    <TableHeader>
      <TableRow>
        <TableHead
          className="bg-bg-white sticky"
          style={{ left: 0, minWidth: 230 }}
        >
          Name
        </TableHead>
        <TableHead>Position</TableHead>
        <TableHead
          className="bg-bg-white sticky"
          style={{ right: 0, minWidth: 150 }}
        >
          Action
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>Ali</TableCell>
        <TableCell>Pegawai</TableCell>
        <TableCell>Edit</TableCell>
      </TableRow>
    </TableBody>
  </Table>
);

const scenarios = {
  docs: () => <Docs />,
  long: () => <Docs data={people(longName)} />,
  groups: () => <Docs columns={groupedColumns} />,
  nested: () => <Docs columns={nestedColumns} />,
  plain: Plain,
};

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  const Scenario = scenarios[window.scenario];
  return (
    <main style={{ padding: 16, paddingBottom: 2000 }}>
      <Scenario />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
