// The page calendar-dialog.test.mjs renders in Chromium: a DatePicker on
// 31 August 2026, in the last of its month's six weeks, and a DateRangePicker
// from 1 to 31 August 2026, taller than any window. An `<output>` counts the
// changes to their values. The test bundles this file with esbuild.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { DatePicker } from "../../react/src/components/date-picker";
import { DateRangePicker } from "../../react/src/components/daterange-picker";

window.ready = [];

const from = new Date(2026, 7, 1);
const to = new Date(2026, 7, 31);

function Page() {
  const [changes, setChanges] = useState(0);
  const onValueChange = () => setChanges((changes) => changes + 1);
  useEffect(() => void window.ready.push("page"), []);
  return (
    <div className="flex h-[2000px] flex-col items-start gap-2 p-2">
      <DatePicker value={to} onValueChange={onValueChange} />
      <DateRangePicker value={{ from, to }} onValueChange={onValueChange} />
      <output>{changes}</output>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
