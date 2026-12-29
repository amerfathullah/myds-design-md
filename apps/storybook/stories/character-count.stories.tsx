import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CharacterCount } from "@amerfathullah/myds-react/character-count";
import { Label } from "@amerfathullah/myds-react/label";
import { createRender } from "../utils";

/**
 * ### Overview
 * A text area that tells people how many characters they have left.
 *
 * ### Usage
 * ```tsx
 * import { CharacterCount } from "@amerfathullah/myds-react/character-count";
 * import { Label } from "@amerfathullah/myds-react/label";
 *
 * <div className="flex w-full max-w-md flex-col gap-1.5">
 *   <Label htmlFor="feedback">Your feedback</Label>
 *   <CharacterCount id="feedback" name="feedback" limit={200} />
 * </div>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/CharacterCount",
  component: CharacterCount,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: { limit: 200 },
} satisfies Meta<typeof CharacterCount>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <div className="flex w-full max-w-md flex-col gap-1.5">
    <Label htmlFor="feedback">Your feedback</Label>
    <CharacterCount id="feedback" name="feedback" limit={200} />
  </div>
);

const NearAndOverTheLimitExample = () => (
  <div className="flex w-full max-w-md flex-col gap-6">
    <CharacterCount
      aria-label="Near the limit"
      limit={30}
      defaultValue="I need help with my form."
    />
    <CharacterCount
      aria-label="Over the limit"
      limit={20}
      defaultValue="I need help with my form."
    />
  </div>
);

const InYourSitesLanguageExample = () => (
  <CharacterCount
    aria-label="Maklum balas"
    limit={200}
    remainingLabel={(count) => `Tinggal ${count} aksara`}
    nearLabel={(count) => `Hanya tinggal ${count} aksara`}
    overLabel={(count) => `Terlebih ${count} aksara`}
  />
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const NearAndOverTheLimit: Story = createRender(
  NearAndOverTheLimitExample,
);

export const InYourSitesLanguage: Story = createRender(
  InYourSitesLanguageExample,
);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const NearAndOverTheLimitDark: Story = createRender(
  inDark(NearAndOverTheLimitExample),
  "dark",
);

export const InYourSitesLanguageDark: Story = createRender(
  inDark(InYourSitesLanguageExample),
  "dark",
);
