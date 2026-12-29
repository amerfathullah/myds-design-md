import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRender, createStory } from "../utils";
import { ProgressBar } from "@amerfathullah/myds-react/progress-bar";

/**
 * ### Overview
 * How far along a task is, such as an upload. Without a `value` it shows only that the task is in progress. It draws
 * the bar alone: name it with `aria-labelledby` or `aria-label`, and write any percentage beside it yourself.
 *
 * ### Usage
 * ```tsx
 * import { ProgressBar } from "@amerfathullah/myds-react/progress-bar";
 *
 * <>
 *   <p id="upload">Uploading documents</p>
 *   <ProgressBar value={60} aria-labelledby="upload" />
 * </>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/ProgressBar",
  component: ProgressBar,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  args: { "aria-label": "Uploading documents", className: "w-72" },
  argTypes: {
    value: {
      description:
        "How much is done, from 0 to `max`. Leave it out, or pass `null`, while that isn't known.",
      control: "number",
    },
    max: {
      table: { defaultValue: { summary: "100" } },
      description: "The value when all of it is done.",
      control: "number",
    },
    variant: {
      table: {
        type: { summary: "enum" },
        defaultValue: { summary: "primary" },
      },
      description: "The fill's colour. Say in text what a status colour means.",
      control: "inline-radio",
      options: ["primary", "success", "warning", "danger"],
    },
    size: {
      table: {
        type: { summary: "enum" },
        defaultValue: { summary: "medium" },
      },
      description: "How thick the bar is: 4px or 8px.",
      control: "inline-radio",
      options: ["small", "medium"],
    },
  },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = createStory({ value: 60 });

export const PrimaryDark: Story = createStory(
  { value: 60, className: "dark w-72" },
  "dark",
);

export const Success: Story = createStory({ value: 100, variant: "success" });

export const SuccessDark: Story = createStory(
  { value: 100, variant: "success", className: "dark w-72" },
  "dark",
);

export const Warning: Story = createStory({ value: 85, variant: "warning" });

export const WarningDark: Story = createStory(
  { value: 85, variant: "warning", className: "dark w-72" },
  "dark",
);

export const Danger: Story = createStory({ value: 40, variant: "danger" });

export const DangerDark: Story = createStory(
  { value: 40, variant: "danger", className: "dark w-72" },
  "dark",
);

export const Small: Story = createStory({ value: 60, size: "small" });

/**
 * With no `value`, a segment slides along the track. Under `prefers-reduced-motion` it stays still, in the middle.
 */
export const Indeterminate: Story = createStory({});

export const IndeterminateDark: Story = createStory(
  { className: "dark w-72" },
  "dark",
);

/**
 * Named by its visible label, with the amount in words for screen readers too.
 */
export const WithLabel: Story = {
  ...createRender(() => (
    <div className="flex w-72 flex-col gap-2">
      <div className="text-body-sm text-txt-black-700 flex justify-between">
        <span id="uploading">Uploading documents</span>
        <span>3 of 8 files</span>
      </div>
      <ProgressBar
        value={3}
        max={8}
        aria-labelledby="uploading"
        aria-valuetext="3 of 8 files"
      />
    </div>
  )),
};
