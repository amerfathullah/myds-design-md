import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Panel,
  PanelContent,
  PanelDetail,
  PanelIcon,
  PanelLabel,
  PanelTitle,
} from "@amerfathullah/myds-react/panel";
import { CheckCircleIcon } from "@amerfathullah/myds-react/icon";
import { createRender } from "../utils";

/**
 * ### Overview
 * A filled box for the one thing a page is there to say, such as that an application was received.
 *
 * ### Usage
 * ```tsx
 * import {
 *   Panel,
 *   PanelContent,
 *   PanelDetail,
 *   PanelIcon,
 *   PanelLabel,
 *   PanelTitle,
 * } from "@amerfathullah/myds-react/panel";
 * import { CheckCircleIcon } from "@amerfathullah/myds-react/icon";
 *
 * <Panel variant="success">
 *   <PanelIcon>
 *     <CheckCircleIcon />
 *   </PanelIcon>
 *   <PanelTitle>Application received</PanelTitle>
 *   <PanelContent>
 *     <PanelLabel>Your reference number:</PanelLabel>
 *     <PanelDetail size="large">HDJ2123F</PanelDetail>
 *   </PanelContent>
 * </Panel>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Panel",
  component: Panel,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <Panel variant="success">
    <PanelIcon>
      <CheckCircleIcon />
    </PanelIcon>
    <PanelTitle>Application received</PanelTitle>
    <PanelContent>
      <PanelLabel>Your reference number:</PanelLabel>
      <PanelDetail size="large">HDJ2123F</PanelDetail>
    </PanelContent>
  </Panel>
);

const VariantsExample = () => (
  <div className="flex flex-col gap-4">
    <Panel>
      <PanelTitle>Applications open on 1 March</PanelTitle>
    </Panel>
    <Panel variant="success">
      <PanelTitle>Payment received</PanelTitle>
    </Panel>
    <Panel variant="warning">
      <PanelTitle>Your application is not complete</PanelTitle>
    </Panel>
    <Panel variant="danger">
      <PanelTitle>Payment failed</PanelTitle>
    </Panel>
  </div>
);

const AsThePagesMainHeadingExample = () => (
  <Panel>
    <PanelTitle asChild>
      <h1>Your appointment is booked</h1>
    </PanelTitle>
    <PanelContent>
      <PanelLabel>Date and time:</PanelLabel>
      <PanelDetail>3 March 2027, 10:00 AM</PanelDetail>
    </PanelContent>
  </Panel>
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const Variants: Story = createRender(VariantsExample);

export const AsThePagesMainHeading: Story = createRender(
  AsThePagesMainHeadingExample,
);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const VariantsDark: Story = createRender(
  inDark(VariantsExample),
  "dark",
);

export const AsThePagesMainHeadingDark: Story = createRender(
  inDark(AsThePagesMainHeadingExample),
  "dark",
);
