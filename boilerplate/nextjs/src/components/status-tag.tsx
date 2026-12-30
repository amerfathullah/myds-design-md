"use client";

import { Tag } from "@amerfathullah/myds-react/tag";
import type { ComponentProps } from "react";
import type { Status } from "@/data/applications";
import type { Dictionary } from "@/dictionaries";

const variants: Record<Status, ComponentProps<typeof Tag>["variant"]> = {
  new: "primary",
  "in-review": "warning",
  approved: "success",
  rejected: "danger",
  withdrawn: "default",
};

type StatusTagProps = {
  status: Status;
  names: Dictionary["dashboard"]["statuses"];
};

/** An application's status, in its colour. */
export function StatusTag({ status, names }: StatusTagProps) {
  return <Tag variant={variants[status]}>{names[status]}</Tag>;
}
