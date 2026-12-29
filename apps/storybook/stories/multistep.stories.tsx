import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@amerfathullah/myds-react/button";
import {
  Multistep,
  MultistepDescription,
  MultistepItem,
  MultistepTitle,
} from "@amerfathullah/myds-react/multistep";
import { createRender } from "../utils";

/**
 * ### Overview
 * The steps of a form or flow, and how far through them the person is. It only
 * shows progress: the app keeps the current step and has the buttons that go on.
 *
 * ### Usage
 * ```tsx
 * import {
 *   Multistep,
 *   MultistepDescription,
 *   MultistepItem,
 *   MultistepTitle,
 * } from "@amerfathullah/myds-react/multistep";
 *
 * <Multistep current={2} aria-label="Your application">
 *   <MultistepItem>
 *     <MultistepTitle href="#account">Account</MultistepTitle>
 *     <MultistepDescription>Your email and password</MultistepDescription>
 *   </MultistepItem>
 *   <MultistepItem>
 *     <MultistepTitle href="#details">Your details</MultistepTitle>
 *     <MultistepDescription>As on your MyKad</MultistepDescription>
 *   </MultistepItem>
 *   <MultistepItem>
 *     <MultistepTitle href="#documents">Documents</MultistepTitle>
 *     <MultistepDescription>Optional</MultistepDescription>
 *   </MultistepItem>
 *   <MultistepItem>
 *     <MultistepTitle href="#review">Review</MultistepTitle>
 *   </MultistepItem>
 * </Multistep>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/Multistep",
  component: Multistep,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: { current: 2 },
} satisfies Meta<typeof Multistep>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <Multistep current={2} aria-label="Your application">
    <MultistepItem>
      <MultistepTitle href="#account">Account</MultistepTitle>
      <MultistepDescription>Your email and password</MultistepDescription>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle href="#details">Your details</MultistepTitle>
      <MultistepDescription>As on your MyKad</MultistepDescription>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle href="#documents">Documents</MultistepTitle>
      <MultistepDescription>Optional</MultistepDescription>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle href="#review">Review</MultistepTitle>
    </MultistepItem>
  </Multistep>
);

const InvalidExample = () => (
  <Multistep current={4} aria-label="Your application">
    <MultistepItem>
      <MultistepTitle href="#account">Account</MultistepTitle>
    </MultistepItem>
    <MultistepItem invalid>
      <MultistepTitle href="#details">Your details</MultistepTitle>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle href="#documents">Documents</MultistepTitle>
    </MultistepItem>
    <MultistepItem>
      <MultistepTitle href="#review">Review</MultistepTitle>
    </MultistepItem>
  </Multistep>
);

const titles = ["Account", "Your details", "Documents", "Review"];

const GoingBackExample = () => {
  const [current, setCurrent] = useState(3);
  return (
    <div className="flex flex-col gap-6">
      <Multistep current={current} aria-label="Your application">
        {titles.map((title, index) => (
          <MultistepItem key={title}>
            <MultistepTitle asChild>
              <button type="button" onClick={() => setCurrent(index + 1)}>
                {title}
              </button>
            </MultistepTitle>
          </MultistepItem>
        ))}
      </Multistep>
      <Button
        variant="primary-fill"
        onClick={() => setCurrent(Math.min(current + 1, titles.length))}
      >
        Continue
      </Button>
    </div>
  );
};

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const Invalid: Story = createRender(InvalidExample);

export const GoingBack: Story = createRender(GoingBackExample);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const InvalidDark: Story = createRender(inDark(InvalidExample), "dark");
