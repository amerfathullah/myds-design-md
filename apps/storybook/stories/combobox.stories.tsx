import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Combobox } from "@amerfathullah/myds-react/combobox";
import { Label } from "@amerfathullah/myds-react/label";
import { createRender } from "../utils";

/**
 * ### Overview
 * A select whose menu has a search field, for a list that is too long to scan.
 *
 * ### Usage
 * ```tsx
 * import { Combobox } from "@amerfathullah/myds-react/combobox";
 * import { Label } from "@amerfathullah/myds-react/label";
 *
 * const states = [
 *   { value: "jhr", label: "Johor" },
 *   { value: "kdh", label: "Kedah" },
 *   { value: "ktn", label: "Kelantan" },
 *   { value: "mlk", label: "Melaka" },
 *   { value: "nsn", label: "Negeri Sembilan" },
 *   { value: "phg", label: "Pahang" },
 * ];
 *
 * <div className="flex flex-col items-start gap-1.5">
 *   <Label htmlFor="state" size="small">
 *     State
 *   </Label>
 *   <Combobox id="state" options={states} placeholder="Select a state" />
 * </div>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: { options: [] },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

const states = [
  { value: "jhr", label: "Johor" },
  { value: "kdh", label: "Kedah" },
  { value: "ktn", label: "Kelantan" },
  { value: "mlk", label: "Melaka" },
  { value: "nsn", label: "Negeri Sembilan" },
  { value: "phg", label: "Pahang" },
];

const DefaultExample = () => (
  <div className="flex flex-col items-start gap-1.5">
    <Label htmlFor="state" size="small">
      State
    </Label>
    <Combobox id="state" options={states} placeholder="Select a state" />
  </div>
);

const MultipleExample = () => (
  <Combobox
    multiple
    label="States"
    options={states}
    defaultValue={["jhr", "kdh"]}
  />
);

const TagsWithTheSearchFieldAtTheBottomExample = () => (
  <Combobox
    multiple
    tags
    searchPosition="bottom"
    label="States"
    options={states}
    defaultValue={["mlk"]}
  />
);

const GroupsDescriptionsAndDisabledOptionsExample = () => (
  <Combobox
    aria-label="Office"
    placeholder="Select an office"
    options={[
      {
        value: "ipoh",
        label: "Ipoh",
        group: "Perak",
        description: "3 counters",
      },
      { value: "taiping", label: "Taiping", group: "Perak", disabled: true },
      { value: "klang", label: "Klang", group: "Selangor" },
    ]}
  />
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const Multiple: Story = createRender(MultipleExample);

export const TagsWithTheSearchFieldAtTheBottom: Story = createRender(
  TagsWithTheSearchFieldAtTheBottomExample,
);

export const GroupsDescriptionsAndDisabledOptions: Story = createRender(
  GroupsDescriptionsAndDisabledOptionsExample,
);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const MultipleDark: Story = createRender(
  inDark(MultipleExample),
  "dark",
);

export const TagsWithTheSearchFieldAtTheBottomDark: Story = createRender(
  inDark(TagsWithTheSearchFieldAtTheBottomExample),
  "dark",
);

export const GroupsDescriptionsAndDisabledOptionsDark: Story = createRender(
  inDark(GroupsDescriptionsAndDisabledOptionsExample),
  "dark",
);
