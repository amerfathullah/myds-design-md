import { fn } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { createStory } from "../utils";
import { Input, InputAddon, InputIcon } from "@amerfathullah/myds-react/input";
import ArrowBack from "../react/arrow-back";
import ArrowForward from "../react/arrow-forward";

/**
 * ### Overview
 * 
> Bunga mawar di tepi jalan,
> Harum semerbak menyentuh hati,
> Komponen input teks jadi pilihan,
> Memudahkan kerja setiap hari. -- ChatGPT
 *
 * Name the input with a `Label` (`htmlFor`) and pass the matching `id`.
 *
 * ### Usage
 * ```tsx
 * import {
 *   ArrowBackIcon,
 *   ArrowForwardIcon,
 * } from "@amerfathullah/myds-react/icon";
 * import { Input, InputAddon, InputIcon } from "@amerfathullah/myds-react/input";
 * import { Label } from "@amerfathullah/myds-react/label";
 *
 * // Default
 * const Default = () => (
 *   <>
 *     <Label htmlFor="name" size="small">Name</Label>
 *     <Input id="name" />
 *   </>
 * );
 *
 * // With Icon
 * const WithIcon = () => (
 *   <>
 *     <Label htmlFor="name-with-icons" size="small">Name</Label>
 *     <Input id="name-with-icons">
 *       <InputIcon position="left"><ArrowBackIcon /></InputIcon>
 *       <InputIcon position="right"><ArrowForwardIcon /></InputIcon>
 *     </Input>
 *   </>
 * );
 *
 * // With Addon
 * const WithAddon = () => (
 *   <>
 *     <Label htmlFor="amount" size="small">Amount</Label>
 *     <Input
 *       id="amount"
 *       prepend={<InputAddon>RM</InputAddon>}
 *       append={<InputAddon>Submit<ArrowForwardIcon className="size-5" /></InputAddon>}
 *     />
 *   </>
 * );
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  args: {
    onClick: fn(),
    size: "small",
    children: "Default",
    prepend: false,
    append: false,
    disabled: false,
    invalid: false,
    // Stories render the field alone, so name it here; in an app, pair it with a `Label` instead.
    "aria-label": "Name",
  },
  argTypes: {
    children: {
      type: "string",
      control: "select",
      options: ["Default", "Left Icon", "Right Icon", "Left + Right Icon"],
      mapping: {
        Default: null,
        "Left Icon": (
          <InputIcon position="left">
            <ArrowBack />
          </InputIcon>
        ),
        "Right Icon": (
          <InputIcon position="right">
            <ArrowForward />
          </InputIcon>
        ),
        "Left + Right Icon": [
          <InputIcon position="left">
            <ArrowBack />
          </InputIcon>,
          <InputIcon position="right">
            <ArrowForward />
          </InputIcon>,
        ],
      },
    },
    size: {
      table: {
        type: {
          summary: "enum",
        },
      },
      description: "Size of the input field",
      control: "inline-radio",
      options: ["small", "medium", "large"],
    },
    disabled: {
      table: {
        type: {
          summary: "boolean",
        },
      },
      description: "Whether the input is disabled",
      control: "boolean",
    },
    invalid: {
      table: {
        type: {
          summary: "boolean",
        },
      },
      description:
        "Whether the input is invalid. Sets the input's `aria-invalid`, which shows the error styling.",
      control: "boolean",
    },
    prepend: {
      type: "boolean",
      control: "boolean",
      mapping: {
        true: <InputAddon>RM</InputAddon>,
        false: null,
      },
    },
    append: {
      type: "boolean",
      control: "boolean",
      mapping: {
        true: (
          <InputAddon className="flex gap-1">
            Submit
            <ArrowForward className="size-5" />
          </InputAddon>
        ),
        false: null,
      },
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = createStory({
  placeholder: "Type something here",
});

export const PrefixIcon: Story = createStory({
  placeholder: "Type something here",
  children: (
    <InputIcon position="left">
      <ArrowBack />
    </InputIcon>
  ),
});

export const SuffixIcon: Story = createStory({
  placeholder: "Type something here",
  children: (
    <InputIcon position="right">
      <ArrowForward />
    </InputIcon>
  ),
});

export const PrefixSuffixIcon: Story = createStory({
  placeholder: "Type something here",
  children: [
    <InputIcon position="left">
      <ArrowBack />
    </InputIcon>,
    <InputIcon position="right">
      <ArrowForward />
    </InputIcon>,
  ],
});

export const PrependInput: Story = createStory({
  placeholder: "Type something here",
  "aria-label": "Amount",
  prepend: <InputAddon>RM</InputAddon>,
});

export const AppendInput: Story = createStory({
  placeholder: "Type something here",
  append: <InputAddon>Copy</InputAddon>,
});

export const DefaultDark: Story = createStory(
  {
    placeholder: "Type something here",
    className: "dark",
  },
  "dark",
);

export const ErrorLight: Story = createStory({
  placeholder: "Type something here",
  invalid: true,
});

export const ErrorDark: Story = createStory(
  {
    placeholder: "Type something here",
    invalid: true,
    className: "dark",
  },
  "dark",
);
