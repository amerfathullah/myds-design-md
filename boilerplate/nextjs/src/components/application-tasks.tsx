"use client";

import {
  TaskList,
  TaskListHint,
  TaskListItem,
  TaskListStatus,
  TaskListTitle,
} from "@amerfathullah/myds-react/task-list";
import { SectionLink } from "./section-link";

export type Task = {
  title: string;
  hint?: string;
  /** Where to do it. Without one, it can't be started yet. */
  href?: string;
  isDone: boolean;
  /** What to call its status */
  status: string;
};

type ApplicationTasksProps = {
  /** The `id` of the heading that names the list */
  labelledBy: string;
  tasks: Task[];
};

/** What's left to do before an application is decided. */
export function ApplicationTasks({ labelledBy, tasks }: ApplicationTasksProps) {
  return (
    <TaskList aria-labelledby={labelledBy}>
      {tasks.map(({ title, hint, href, isDone, status }) => (
        <TaskListItem key={title}>
          {href ? (
            <TaskListTitle asChild>
              <SectionLink href={href}>{title}</SectionLink>
            </TaskListTitle>
          ) : (
            <TaskListTitle>{title}</TaskListTitle>
          )}
          {hint && <TaskListHint>{hint}</TaskListHint>}
          <TaskListStatus variant={isDone ? "completed" : "incomplete"}>
            {status}
          </TaskListStatus>
        </TaskListItem>
      ))}
    </TaskList>
  );
}
