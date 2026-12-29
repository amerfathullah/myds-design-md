import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PasswordInput } from "@amerfathullah/myds-react/password-input";
import { Label } from "@amerfathullah/myds-react/label";
import { createRender } from "../utils";

/**
 * ### Overview
 * A field for a password, with a button that shows what was typed.
 *
 * ### Usage
 * ```tsx
 * import { PasswordInput } from "@amerfathullah/myds-react/password-input";
 * import { Label } from "@amerfathullah/myds-react/label";
 *
 * <div className="flex w-full max-w-sm flex-col gap-1.5">
 *   <Label htmlFor="password" size="small">
 *     Password
 *   </Label>
 *   <PasswordInput id="password" autoComplete="current-password" />
 * </div>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/PasswordInput",
  component: PasswordInput,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <div className="flex w-full max-w-sm flex-col gap-1.5">
    <Label htmlFor="password" size="small">
      Password
    </Label>
    <PasswordInput id="password" autoComplete="current-password" />
  </div>
);

const SizeExample = () => (
  <div className="flex w-full max-w-sm flex-col gap-4">
    <PasswordInput aria-label="Small password" size="small" />
    <PasswordInput aria-label="Medium password" size="medium" />
    <PasswordInput aria-label="Large password" size="large" />
  </div>
);

const InvalidExample = () => (
  <div className="flex w-full max-w-sm flex-col gap-1.5">
    <Label htmlFor="password-invalid" size="small">
      Password
    </Label>
    <PasswordInput
      id="password-invalid"
      aria-describedby="password-error"
      invalid
    />
    <p id="password-error" className="text-body-sm text-txt-danger">
      Please enter a password
    </p>
  </div>
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const Size: Story = createRender(SizeExample);

export const Invalid: Story = createRender(InvalidExample);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const SizeDark: Story = createRender(inDark(SizeExample), "dark");

export const InvalidDark: Story = createRender(inDark(InvalidExample), "dark");
