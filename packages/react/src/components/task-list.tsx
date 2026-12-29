"use client";

import { Slot } from "@radix-ui/react-slot";
import {
  ComponentProps,
  forwardRef,
  ForwardRefExoticComponent,
  useContext,
  useId,
  useMemo,
} from "react";
import { clx } from "../utils";
import { sharedContext } from "../utils/registry";
import { Tag } from "./tag";

/** The ids of a task's hint and status, which describe its link */
const TaskListItemContext = sharedContext<{
  hintId?: string;
  statusId?: string;
}>("TaskListItemContext", {});

/** The tasks a person has to complete, each with its status */
const TaskList: ForwardRefExoticComponent<ComponentProps<"ul">> = forwardRef(
  ({ className, ...props }, ref) => (
    <ul ref={ref} className={clx("font-body w-full", className)} {...props} />
  ),
);
TaskList.displayName = "TaskList";

/** One task: a TaskListTitle, a TaskListHint if it needs one, and a
 * TaskListStatus */
const TaskListItem: ForwardRefExoticComponent<ComponentProps<"li">> =
  forwardRef(({ className, ...props }, ref) => {
    const id = useId();
    const ids = useMemo(
      () => ({ hintId: `${id}-hint`, statusId: `${id}-status` }),
      [id],
    );
    return (
      <TaskListItemContext.Provider value={ids}>
        <li
          ref={ref}
          className={clx(
            "border-otl-gray-200 relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 border-b py-3 transition-colors",
            // Only a task that opens something answers the pointer
            "has-[a]:hover:bg-bg-washed",
            className,
          )}
          {...props}
        />
      </TaskListItemContext.Provider>
    );
  });
TaskListItem.displayName = "TaskListItem";

interface TaskListTitleProps extends ComponentProps<"a"> {
  /** Renders its child, such as a router's link, in place of the `<a>` */
  asChild?: boolean;
}

/**
 * The task's name. With an `href`, or a link through `asChild`, it opens the
 * task, and a press anywhere in the row follows it. Without either it's plain
 * text, for a task that can't be started yet.
 */
const TaskListTitle: ForwardRefExoticComponent<TaskListTitleProps> = forwardRef(
  ({ asChild, className, ...props }, ref) => {
    const { hintId, statusId } = useContext(TaskListItemContext);
    const isLink = asChild || props.href !== undefined;
    const Comp = asChild ? Slot : "a";
    const style = "text-body-md text-txt-black-900 col-start-1 font-medium";
    if (!isLink)
      return (
        <span
          ref={ref as React.Ref<HTMLSpanElement>}
          className={clx(style, className)}
          {...(props as ComponentProps<"span">)}
        />
      );
    return (
      <Comp
        ref={ref}
        aria-describedby={
          hintId && statusId ? `${hintId} ${statusId}` : undefined
        }
        className={clx(
          style,
          "w-fit focus-visible:outline-hidden",
          // Covers the row, for a press on any of it, and shows the ring on it
          "after:absolute after:inset-0 after:rounded-xs",
          "focus-visible:after:ring-fr-primary focus-visible:after:ring-3 forced-colors:focus-visible:after:outline-2",
          "in-[li:hover]:underline",
          className,
        )}
        {...props}
      />
    );
  },
);
TaskListTitle.displayName = "TaskListTitle";

/** What the person needs to know before they start the task */
const TaskListHint: ForwardRefExoticComponent<ComponentProps<"p">> = forwardRef(
  ({ className, ...props }, ref) => {
    const { hintId } = useContext(TaskListItemContext);
    return (
      <p
        ref={ref}
        id={hintId}
        className={clx(
          "text-body-sm text-txt-black-700 col-start-1 mt-0.5",
          className,
        )}
        {...props}
      />
    );
  },
);
TaskListHint.displayName = "TaskListHint";

interface TaskListStatusProps extends ComponentProps<"div"> {
  /**
   * `completed` is plain text, as nothing is left to do, and `incomplete` a
   * Tag, which draws the eye to it
   * @default "incomplete"
   */
  variant?: "completed" | "incomplete";
  /** @default "Completed" or "Incomplete", by its variant */
  children?: ComponentProps<"div">["children"];
}

/** Whether the task is completed. Put it last in the task. */
const TaskListStatus: ForwardRefExoticComponent<TaskListStatusProps> =
  forwardRef(
    ({ children, className, variant = "incomplete", ...props }, ref) => {
      const { statusId } = useContext(TaskListItemContext);
      const completed = variant === "completed";
      return (
        <div
          ref={ref}
          id={statusId}
          className={clx(
            "text-body-sm text-txt-black-500 col-start-2 row-span-2 row-start-1 flex items-start",
            completed && "pt-0.5",
            className,
          )}
          {...props}
        >
          {completed ? (
            (children ?? "Completed")
          ) : (
            // Its height is the title's line and 2px above and below it
            <Tag variant="warning" size="medium" className="-my-0.5">
              {children ?? "Incomplete"}
            </Tag>
          )}
        </div>
      );
    },
  );
TaskListStatus.displayName = "TaskListStatus";

export { TaskList, TaskListItem, TaskListTitle, TaskListHint, TaskListStatus };
