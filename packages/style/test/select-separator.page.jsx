// The page select-separator.test.mjs and select-group-title.test.mjs render in
// Chromium: a Select open from its first render, whose list holds two titled
// groups with a SelectSeparator between them, then a SelectFooter. The tests
// bundle this file with esbuild. `data-test` names the list's panel, the first
// group's title, the separator and the footer.
import { createRoot } from "react-dom/client";

import {
  Select,
  SelectContent,
  SelectFooter,
  SelectGroup,
  SelectGroupTitle,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";

function Page() {
  return (
    <Select defaultOpen>
      <SelectTrigger>
        <SelectValue label="Food" />
      </SelectTrigger>
      <SelectContent data-test="panel">
        <SelectGroup>
          <SelectGroupTitle data-test="title">Fruits</SelectGroupTitle>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectGroup>
        <SelectSeparator data-test="separator" />
        <SelectGroup>
          <SelectGroupTitle>Meat</SelectGroupTitle>
          <SelectItem value="beef">Beef</SelectItem>
          <SelectItem value="chicken">Chicken</SelectItem>
        </SelectGroup>
        <SelectFooter data-test="footer">Reset</SelectFooter>
      </SelectContent>
    </Select>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
