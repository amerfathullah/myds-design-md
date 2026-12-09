// The page data-table-scroll.test.mjs renders in Chromium: four
// height-limited tables, each between a button before it and one after it,
// whose sticky header or pinned columns sit inside their scroll box.
// "checkbox" is a DataTable with checkbox selection, sort, widen and tooltip
// controls in its header, and an Edit button in each row. "grouped" is the
// same with a two-row grouped header. "wrapped" is a plain Table, 480px wide,
// whose header labels wrap onto several lines, with a link and a button in
// each row. "pinned" is a 480px DataTable that pins the selection column and
// Name on the left and Action on the right, with a link and a button in
// unpinned columns, so it scrolls sideways too. "widen", with no height
// limit, pins Name, which one long name truncates until it's widened. The
// test bundles this file with esbuild.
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

window.ready = [];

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

const name = {
  id: "name",
  accessorKey: "name",
  header: "Name",
  meta: { sortable: true, expandable: true },
};
const age = {
  id: "age",
  accessorKey: "age",
  header: "Age",
  meta: { tooltip: "Umur dalam tahun" },
};
const position = {
  id: "position",
  accessorKey: "position",
  header: "Position",
  meta: { sortable: true, expandable: true },
};
const action = {
  id: "action",
  header: "Action",
  cell: ({ row }) => (
    <Button type="button" size="small" variant="default-outline">
      Edit {row.original.name}
    </Button>
  ),
};

const columns = [name, age, position, action];

const groupedColumns = [
  { id: "employee", header: "Employee", columns: [name, age, position] },
  { id: "application", header: "Application", columns: [action] },
];

// For the pinned table: a link and a button in unpinned columns
const pinnedColumns = [
  name,
  {
    id: "profile",
    header: "Profile",
    cell: ({ row }) => (
      <a href={`#${row.original.id}`} className="whitespace-nowrap underline">
        Profile {row.original.id}
      </a>
    ),
  },
  age,
  position,
  {
    id: "message",
    header: "Message",
    cell: ({ row }) => (
      <Button type="button" size="small" variant="default-outline">
        Message {row.original.id}
      </Button>
    ),
  },
  action,
];

const pin = { left: ["_checkbox", "name"], right: ["action"] };

// A table between a button before it and one after it, each named for it
function Between({ id, width, children }) {
  return (
    <div data-test={id} style={{ width, marginTop: 24 }}>
      <Button type="button" variant="default-outline">
        Before {id}
      </Button>
      <div style={{ marginBlock: 16 }}>{children}</div>
      <Button type="button" variant="default-outline">
        After {id}
      </Button>
    </div>
  );
}

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  return (
    <main style={{ padding: 16 }}>
      <Between id="checkbox" width={760}>
        <DataTable
          className="max-h-[260px]"
          columns={columns}
          data={people}
          selection={{ id_by: "id", mode: "checkbox" }}
        />
      </Between>
      <Between id="grouped" width={760}>
        <DataTable
          className="max-h-[300px]"
          columns={groupedColumns}
          data={people}
          selection={{ id_by: "id", mode: "checkbox" }}
        />
      </Between>
      <Between id="wrapped" width={480}>
        <Table className="max-h-[260px]">
          <TableHeader>
            <TableRow>
              <TableHead>Name of the person applying</TableHead>
              <TableHead>Their profile on the portal</TableHead>
              <TableHead>Age in years at the closing date</TableHead>
              <TableHead>Action to take on this application</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map((person) => (
              <TableRow key={person.id}>
                <TableCell>{person.name}</TableCell>
                <TableCell>
                  <a href={`#${person.id}`} className="underline">
                    Profile
                  </a>
                </TableCell>
                <TableCell>{person.age}</TableCell>
                <TableCell>
                  <Button type="button" size="small" variant="default-outline">
                    Edit {person.name}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Between>
      <Between id="pinned" width={480}>
        <DataTable
          className="max-h-[260px]"
          columns={pinnedColumns}
          data={people}
          pin={pin}
          selection={{ id_by: "id", mode: "checkbox" }}
        />
      </Between>
      {/* Person 3's long name truncates Name, which is pinned, until it's
          widened */}
      <div data-test="widen" style={{ width: 760, marginTop: 24 }}>
        <DataTable
          columns={columns}
          data={people.map((person) =>
            person.id === "p3"
              ? { ...person, name: "Person 3 bin Abdullah Rahman Hakim Al-Haj" }
              : person,
          )}
          pin={{ left: ["name"] }}
        />
      </div>
      <div style={{ height: 600 }} />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
