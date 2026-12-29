import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Details,
  DetailsContent,
  DetailsTrigger,
} from "@amerfathullah/myds-react/details";
import { createRender } from "../utils";

/**
 * ### Overview
 * Text that people open when they need it.
 *
 * ### Usage
 * ```tsx
 * import { Details, DetailsContent, DetailsTrigger } from "@amerfathullah/myds-react/details";
 *
 * <Details>
 *   <DetailsTrigger>
 *     What is a Design System, and why do we need one?
 *   </DetailsTrigger>
 *   <DetailsContent>
 *     A Design System is a set of reusable components and guidelines that ensure
 *     consistency and efficiency in design and development across products.
 *   </DetailsContent>
 * </Details>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Details",
  component: Details,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Details>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <Details>
    <DetailsTrigger>
      What is a Design System, and why do we need one?
    </DetailsTrigger>
    <DetailsContent>
      A Design System is a set of reusable components and guidelines that ensure
      consistency and efficiency in design and development across products.
    </DetailsContent>
  </Details>
);

const OpenAtFirstExample = () => (
  <Details open>
    <DetailsTrigger>What is a MyKad number?</DetailsTrigger>
    <DetailsContent>
      The 12 digits on the front of your identity card.
    </DetailsContent>
  </Details>
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const OpenAtFirst: Story = createRender(OpenAtFirstExample);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const OpenAtFirstDark: Story = createRender(
  inDark(OpenAtFirstExample),
  "dark",
);
