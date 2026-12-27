"use client";
import { clx } from "@amerfathullah/myds-react/utils";
import type { ComponentProps } from "react";

/**
 * HomeLayout's `container` slot. Fumadocs renders a `<main>` around its header
 * and the page. This is a `<div>`, so that each page renders its own `<main>`,
 * which the skip link points at, after the header (#421).
 */
export function HomeContainer({
  className,
  ...props
}: Omit<ComponentProps<"main">, "ref">) {
  return (
    <div
      id="nd-home-layout"
      {...props}
      className={clx("flex flex-1 flex-col", className)}
    />
  );
}
