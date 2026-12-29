import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  TaskList,
  TaskListHint,
  TaskListItem,
  TaskListStatus,
  TaskListTitle,
} from "@amerfathullah/myds-react/task-list";
import { createRender } from "../utils";

/**
 * ### Overview
 * The tasks people have to complete, each with its status.
 *
 * ### Usage
 * ```tsx
 * import {
 *   TaskList,
 *   TaskListHint,
 *   TaskListItem,
 *   TaskListStatus,
 *   TaskListTitle,
 * } from "@amerfathullah/myds-react/task-list";
 *
 * <TaskList>
 *   <TaskListItem>
 *     <TaskListTitle href="#register">Register an account</TaskListTitle>
 *     <TaskListStatus variant="completed" />
 *   </TaskListItem>
 *   <TaskListItem>
 *     <TaskListTitle href="#documents">Upload supporting documents</TaskListTitle>
 *     <TaskListHint>Include payslips from the past 6 months</TaskListHint>
 *     <TaskListStatus variant="incomplete" />
 *   </TaskListItem>
 * </TaskList>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/TaskList",
  component: TaskList,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof TaskList>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <TaskList>
    <TaskListItem>
      <TaskListTitle href="#register">Register an account</TaskListTitle>
      <TaskListStatus variant="completed" />
    </TaskListItem>
    <TaskListItem>
      <TaskListTitle href="#documents">
        Upload supporting documents
      </TaskListTitle>
      <TaskListHint>Include payslips from the past 6 months</TaskListHint>
      <TaskListStatus variant="incomplete" />
    </TaskListItem>
  </TaskList>
);

const GroupsExample = () => (
  <div className="flex flex-col gap-6">
    <div>
      <h4
        id="prepare"
        className="text-body-lg text-txt-black-900 font-semibold"
      >
        Prepare your application
      </h4>
      <TaskList aria-labelledby="prepare">
        <TaskListItem>
          <TaskListTitle href="#personal">
            Fill in your personal information
          </TaskListTitle>
          <TaskListStatus variant="completed" />
        </TaskListItem>
      </TaskList>
    </div>
    <div>
      <h4 id="send" className="text-body-lg text-txt-black-900 font-semibold">
        Send your application
      </h4>
      <TaskList aria-labelledby="send">
        <TaskListItem>
          <TaskListTitle href="#pay">Pay the processing fee</TaskListTitle>
          <TaskListHint>Amount due: RM120.00</TaskListHint>
          <TaskListStatus variant="incomplete" />
        </TaskListItem>
      </TaskList>
    </div>
  </div>
);

const ATaskThatCantBeStartedExample = () => (
  <TaskList>
    <TaskListItem>
      <TaskListTitle>Submit your application</TaskListTitle>
      <TaskListHint>Complete the other tasks first</TaskListHint>
      <TaskListStatus variant="completed">Cannot start yet</TaskListStatus>
    </TaskListItem>
  </TaskList>
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const Groups: Story = createRender(GroupsExample);

export const ATaskThatCantBeStarted: Story = createRender(
  ATaskThatCantBeStartedExample,
);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const GroupsDark: Story = createRender(inDark(GroupsExample), "dark");

export const ATaskThatCantBeStartedDark: Story = createRender(
  inDark(ATaskThatCantBeStartedExample),
  "dark",
);
