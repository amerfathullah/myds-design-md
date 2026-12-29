import { Preview } from "@storybook/react-vite";
import "./global.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    deepControls: { enabled: true },
    a11y: {
      // Fail a story's test on a violation. The addon's default only warns.
      test: "error",
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
