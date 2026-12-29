import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BlockQuote, InsetText } from "@amerfathullah/myds-react/inset-text";
import { createRender } from "../utils";

/**
 * ### Overview
 * Text set apart from what's around it, or a quote.
 *
 * ### Usage
 * ```tsx
 * import { BlockQuote, InsetText } from "@amerfathullah/myds-react/inset-text";
 *
 * <InsetText>
 *   It may take up to 1 month to receive the result of your application, depending
 *   on the accuracy of the information in this form.
 * </InsetText>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/InsetText",
  component: InsetText,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof InsetText>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <InsetText>
    It may take up to 1 month to receive the result of your application,
    depending on the accuracy of the information in this form.
  </InsetText>
);

const QuoteExample = () => (
  <BlockQuote author="The Designer">
    “Designing forms for government services isn’t just about aesthetics. It’s
    about accessibility and efficiency.”
  </BlockQuote>
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const Quote: Story = createRender(QuoteExample);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const QuoteDark: Story = createRender(inDark(QuoteExample), "dark");
