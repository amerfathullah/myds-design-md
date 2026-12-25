// The page pagination-wrap.test.mjs renders in Chromium: one Pagination of 20
// pages at a time, inside 16px side padding. `window.show(name, dir)` renders
// a case, in a page that reads in `dir`. The test bundles this file with
// esbuild.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import {
  AutoPagination,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationNumber,
  PaginationPrevious,
} from "../../react/src/components/pagination";

const pages = (page) => ({ page, count: 200, limit: 10, onPageChange() {} });
const malay = { previousLabel: "Sebelumnya", nextLabel: "Seterusnya" };

// A list an author builds from the parts, as wide as AutoPagination's on a
// middle page
const HandBuilt = ({ className }) => (
  <Pagination {...pages(10)}>
    <PaginationContent className={className}>
      {[
        <PaginationPrevious />,
        <PaginationNumber number={1} />,
        <PaginationEllipsis />,
        <PaginationNumber number={9} />,
        <PaginationNumber number={10} />,
        <PaginationNumber number={11} />,
        <PaginationEllipsis />,
        <PaginationNumber number={20} />,
        <PaginationNext />,
      ].map((part, index) => (
        <PaginationItem key={index}>{part}</PaginationItem>
      ))}
    </PaginationContent>
  </Pagination>
);

const cases = {
  "default, first page": <AutoPagination {...pages(1)} />,
  "default, middle page": <AutoPagination {...pages(10)} />,
  "default, maxDisplay 7": <AutoPagination {...pages(1)} maxDisplay={7} />,
  simple: <AutoPagination {...pages(2)} type="simple" />,
  "simple in Malay": <AutoPagination {...pages(2)} {...malay} type="simple" />,
  full: <AutoPagination {...pages(2)} type="full" />,
  "full in Malay": (
    <AutoPagination
      {...pages(2)}
      {...malay}
      type="full"
      fullText="Halaman 2 daripada 20"
    />
  ),
  "hand-built": <HandBuilt />,
  "hand-built, flex-nowrap": <HandBuilt className="flex-nowrap" />,
};

const root = createRoot(document.getElementById("root"));
window.show = (name, dir) => {
  document.documentElement.dir = dir;
  flushSync(() =>
    root.render(<div style={{ padding: 16 }}>{cases[name]}</div>),
  );
};
window.cases = Object.keys(cases);
