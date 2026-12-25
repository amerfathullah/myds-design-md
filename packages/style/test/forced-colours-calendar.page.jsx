// The page forced-colours-calendar.test.mjs renders in Chromium: one Calendar
// of a month in 2026, as DatePicker and DateRangePicker render it, with the
// days picked, disabled and today that a case names. `window.show(name)`
// renders a case in a new Calendar, in the day view, and `month` replaces the
// month it opens on. The test bundles this file with esbuild.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { Calendar } from "../../react/src/components/calendar";

const november = (day) => new Date(2026, 10, day);
const december = (day) => new Date(2026, 11, day);
const range = (from, to) => ({ mode: "range", selected: { from, to } });
const single = (selected) => ({ mode: "single", selected });
const today = { today: november(19) };
const disabled = { disabled: [november(12), november(19)] };

const cases = {
  plain: single(),
  "a day": single(november(12)),
  "two days": { mode: "multiple", selected: [november(12), november(13)] },
  "a range": range(november(10), november(13)),
  "a one-day range": range(november(12), november(12)),
  "a range with only a start": range(november(12)),
  "a range into December": range(november(28), december(3)),
  "a day in December": single(december(2)),
  disabled: { ...single(), ...disabled },
  "a disabled day": { ...single(november(12)), ...disabled },
  today: { ...single(), ...today },
  "today disabled": { ...single(), ...disabled, ...today },
  "19 picked": single(november(19)),
  "today picked": { ...single(november(19)), ...today },
  "a range over 19": range(november(17), november(20)),
  "a range over today": { ...range(november(17), november(20)), ...today },
};

const root = createRoot(document.getElementById("root"));
let shown = 0;
window.show = (name, month = november(1)) =>
  flushSync(() =>
    root.render(
      <div style={{ width: 304, margin: 16 }}>
        <Calendar
          key={shown++}
          month={month}
          // Outside every month shown, unless the case sets it
          today={new Date(2020, 0, 1)}
          {...cases[name]}
        />
      </div>,
    ),
  );
window.show("plain");
