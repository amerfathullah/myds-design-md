// The page calendar-limits.test.mjs renders in Chromium: a DatePicker, and a
// DateRangePicker, with `minYear={2020}` and `maxYear={2030}`. `window.value`
// is DatePicker's value and `window.range` DateRangePicker's, each day a
// [year, month index, day]. An `<output>` shows what each holds.
// The test bundles this file with esbuild.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { DatePicker } from "../../react/src/components/date-picker";
import { DateRangePicker } from "../../react/src/components/daterange-picker";

window.ready = [];

const day = (parts) => parts && new Date(...parts);
const text = (date) => date?.toLocaleDateString("en-CA") ?? "none";
const limits = { minYear: 2020, maxYear: 2030 };

function Page() {
  const [date, setDate] = useState(day(window.value));
  const [range, setRange] = useState({
    from: day(window.range?.from),
    to: day(window.range?.to),
  });
  useEffect(() => void window.ready.push("page"), []);
  return (
    <div className="flex flex-col items-start gap-2 p-4">
      {window.range ? (
        <DateRangePicker value={range} onValueChange={setRange} {...limits} />
      ) : (
        <DatePicker value={date} onValueChange={setDate} {...limits} />
      )}
      <output>
        {window.range
          ? `${text(range?.from)} to ${text(range?.to)}`
          : text(date)}
      </output>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
