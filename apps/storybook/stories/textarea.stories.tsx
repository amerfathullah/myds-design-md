import { fn } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { createStory } from "../utils";
import { TextArea } from "@amerfathullah/myds-react/textarea";

/**
 * ### Overview
 * TextArea is a multi-line text input component designed for longer form content.
 * Unlike the Input component which is limited to a single line, TextArea expands
 * vertically to accommodate multiple lines of text.
 * Name it with a `Label` (`htmlFor`) and pass the matching `id`.
 *
 * > Kertas putih di atas meja,
 * > Tempat menulis kata hati,
 * > TextArea membantu kerja,
 * > Ruang bebas mengisi arti. -- Claude
 *
 * ### Usage
 * ```tsx
 * import { Label } from "@amerfathullah/myds-react/label";
 * import { TextArea } from "@amerfathullah/myds-react/textarea";
 *
 * <>
 *   <Label htmlFor="message">Message</Label>
 *   <TextArea id="message" />
 * </>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/TextArea",
  component: TextArea,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { subtitle: "Multi-line text input for longer form content" },
  },
  args: {
    invalid: false,
    // Stories render the field alone, so name it here; in an app, pair it with a `Label` instead.
    "aria-label": "Message",
  },
  argTypes: {
    size: {
      description: "Controls the size of the textarea",
      table: {
        type: { summary: "small | medium | large" },
        defaultValue: { summary: "medium" },
      },
      control: "inline-radio",
      options: ["small", "medium", "large"],
    },
    placeholder: {
      description: "Placeholder text displayed when the textarea is empty",
      control: "text",
    },
    disabled: {
      description: "Whether the textarea is disabled",
      control: "boolean",
    },
    invalid: {
      description:
        "Whether the textarea is invalid. Sets the textarea's `aria-invalid`, which shows the error styling",
      table: {
        type: { summary: "boolean" },
      },
      control: "boolean",
    },
  },
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Enter your message here...",
    size: "medium",
  },
};

export const Dark: Story = createStory(
  {
    placeholder: "Enter your message here...",
    size: "medium",
    className: "dark",
  },
  "dark",
);

export const DisabledLight: Story = {
  args: {
    placeholder: "Enter your message here...",
    size: "medium",
    disabled: true,
  },
};

export const DisabledDark: Story = createStory(
  {
    placeholder: "Enter your message here...",
    size: "medium",
    disabled: true,
    className: "dark",
  },
  "dark",
);

export const ErrorLight: Story = createStory({
  placeholder: "Enter your message here...",
  size: "medium",
  invalid: true,
});

export const ErrorDark: Story = createStory(
  {
    placeholder: "Enter your message here...",
    size: "medium",
    invalid: true,
    className: "dark",
  },
  "dark",
);
