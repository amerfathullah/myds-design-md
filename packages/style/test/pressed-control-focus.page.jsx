// The page pressed-control-focus.test.mjs renders in Chromium, as
// `window.scenario`: `"pills"`, `"pill-dialog"`, `"pill-closes-dialog"`,
// `"callout-closes-dialog"`, `"search"`, `"pagination"`, a DataTable as
// `"table"`, a DatePicker or DateRangePicker near `maxYear` as `"date-picker"`
// or `"date-range"`, or `"looks"`: a natively disabled Button of each variant beside
// one that is `aria-disabled` with `keptDisabledLook`.
// The test bundles this file with esbuild.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { Callout, CalloutTitle } from "../../react/src/components/callout";
import { DatePicker } from "../../react/src/components/date-picker";
import { DateRangePicker } from "../../react/src/components/daterange-picker";
import { DataTable } from "../../react/src/components/data-table";
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../../react/src/components/dialog";
import { AutoPagination } from "../../react/src/components/pagination";
import { Pill } from "../../react/src/components/pill";
import {
  SearchBar,
  SearchBarClearButton,
  SearchBarInput,
  SearchBarInputContainer,
  SearchBarSearchButton,
} from "../../react/src/components/search-bar";
import { keptDisabledLook } from "../../react/src/utils/kept-disabled";

window.ready = [];

function Pills() {
  const [names, setNames] = useState(["A", "B"]);
  return names.map((name) => (
    <Pill
      key={name}
      closeLabel={`Buang ${name}`}
      onDismiss={() => setNames(names.filter((other) => other !== name))}
    >
      {name}
    </Pill>
  ));
}

function InDialog({ make }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>Open</Button>
      </DialogTrigger>
      <DialogBody>
        <DialogTitle>Tapis</DialogTitle>
        <DialogDescription>Pilih negeri.</DialogDescription>
        {make(() => setOpen(false))}
      </DialogBody>
    </Dialog>
  );
}

function Search() {
  const [query, setQuery] = useState("kad");
  return (
    <SearchBar size="large">
      <SearchBarInputContainer>
        <SearchBarInput
          aria-label="Cari"
          value={query}
          onValueChange={setQuery}
        />
        {query && <SearchBarClearButton onClick={() => setQuery("")} />}
        <SearchBarSearchButton />
      </SearchBarInputContainer>
    </SearchBar>
  );
}

function Pages() {
  const [page, setPage] = useState(2);
  return (
    <>
      <AutoPagination
        type="simple"
        page={page}
        count={3}
        limit={1}
        onPageChange={setPage}
      />
      <output>{page}</output>
    </>
  );
}

const variants = ["default", "danger", "primary"].flatMap((colour) =>
  ["fill", "outline", "ghost"]
    .map((style) => `${colour}-${style}`)
    .filter((variant) => variant !== "default-fill"),
);

const scenarios = {
  pills: <Pills />,
  "pill-dialog": <InDialog make={() => <Pills />} />,
  "pill-closes-dialog": (
    <InDialog
      make={(close) => (
        <Pill closeLabel="Buang A" onDismiss={close}>
          A
        </Pill>
      )}
    />
  ),
  "callout-closes-dialog": (
    <InDialog
      make={(close) => (
        <Callout dismissible closeLabel="Buang A" onDismiss={close}>
          <CalloutTitle>Maklumat: Penapis disimpan</CalloutTitle>
        </Callout>
      )}
    />
  ),
  search: <Search />,
  pagination: <Pages />,
  table: (
    <DataTable
      columns={[{ id: "name", accessorKey: "name", header: "Nama" }]}
      data={[
        { id: "1", name: "Aminah" },
        { id: "2", name: "Badrul" },
      ]}
      selection={{ id_by: "id", mode: "radio" }}
    />
  ),
  "date-picker": (
    <DatePicker value={new Date(2026, 10, 5)} minYear={2024} maxYear={2026} />
  ),
  "date-range": (
    <DateRangePicker
      value={{ from: new Date(2024, 1, 5), to: new Date(2026, 10, 5) }}
      minYear={2024}
      maxYear={2026}
    />
  ),
  looks: variants.map((variant) => (
    <div key={variant} data-variant={variant}>
      <Button variant={variant} disabled>
        Go
      </Button>
      <Button
        variant={variant}
        aria-disabled
        className={keptDisabledLook(variant)}
      >
        Go
      </Button>
    </div>
  )),
};

function Page() {
  useEffect(() => void window.ready.push("page"), []);
  return (
    <div className="space-y-2 p-4">
      <Button variant="default-outline">Before</Button>
      {scenarios[window.scenario]}
      <Button variant="default-outline">After</Button>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
