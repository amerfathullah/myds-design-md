import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Backlink } from "@amerfathullah/myds-react/backlink";
import { createRender } from "../utils";

/**
 * ### Overview
 * A link to the page before this one, or the one above it.
 *
 * ### Usage
 * ```tsx
 * import { Backlink } from "@amerfathullah/myds-react/backlink";
 *
 * <Backlink href="#backlink">Back to all articles</Backlink>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Backlink",
  component: Backlink,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Backlink>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <Backlink href="#backlink">Back to all articles</Backlink>
);

const WithARoutersLinkExample = () => (
  <Backlink asChild>
    <a href="#with-a-routers-link">Back to all articles</a>
  </Backlink>
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const WithARoutersLink: Story = createRender(WithARoutersLinkExample);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const WithARoutersLinkDark: Story = createRender(
  inDark(WithARoutersLinkExample),
  "dark",
);
