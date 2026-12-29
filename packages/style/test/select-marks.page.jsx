// The page select-marks.test.mjs renders in Chromium. The test bundles this
// file with esbuild. It has a trigger for each count below, by control and
// size, each in a `data-test` wrapper: `select small 0`, `combobox large 12`
// and so on. With `#select` or `#combobox` it shows one single-choice control
// instead, open, whose picked option has the tick.
import { createRoot } from "react-dom/client";

import { Combobox } from "../../react/src/components/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";

const counts = [0, 1, 12];
const sizes = ["small", "medium", "large"];
const options = Array.from({ length: 12 }, (_, i) => ({
  value: `${i}`,
  label: `Option ${i}`,
}));

function SelectOf({ children, ...props }) {
  return (
    <Select {...props}>
      <SelectTrigger aria-label="Select">
        <SelectValue placeholder="Pick" />
      </SelectTrigger>
      <SelectContent>
        {options.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const Triggers = () =>
  sizes.flatMap((size) =>
    counts.flatMap((count) => {
      const value = options.slice(0, count).map((option) => option.value);
      return [
        <div
          key={`select ${size} ${count}`}
          data-test={`select ${size} ${count}`}
        >
          <SelectOf multiple size={size} defaultValue={value} />
        </div>,
        <div
          key={`combobox ${size} ${count}`}
          data-test={`combobox ${size} ${count}`}
        >
          <Combobox
            aria-label="Combobox"
            multiple
            size={size}
            options={options}
            defaultValue={value}
            placeholder="Pick"
          />
        </div>,
      ];
    }),
  );

const pages = {
  "": <Triggers />,
  "#select": <SelectOf defaultOpen defaultValue="1" />,
  "#combobox": (
    <Combobox aria-label="Combobox" options={options} defaultValue="1" />
  ),
};

createRoot(document.getElementById("root")).render(pages[window.view ?? ""]);
