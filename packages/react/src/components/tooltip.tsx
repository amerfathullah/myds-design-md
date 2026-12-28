"use client";

// The directive keeps Tooltip importable from a Server Component, now that it
// reads the library's own context (`useLayerClass`). Before, only Radix's
// parts needed the client, and they carry a directive of their own.
import {
  ComponentProps,
  ComponentPropsWithoutRef,
  forwardRef,
  ForwardRefExoticComponent,
  FunctionComponent,
} from "react";
import {
  Tooltip as Root,
  TooltipProvider,
  TooltipTrigger as Trigger,
  TooltipContent as Content,
  TooltipPortal as Portal,
  TooltipArrow as Arrow,
} from "@radix-ui/react-tooltip";
import { clx } from "../utils";
import { useLayerClass } from "../utils/layer";
import { cva } from "class-variance-authority";

const Tooltip: FunctionComponent<ComponentProps<typeof Root>> = (props) => {
  return (
    <TooltipProvider delayDuration={200}>
      <Root {...props} />
    </TooltipProvider>
  );
};
Tooltip.displayName = TooltipProvider.displayName;

/**
 * Radix's trigger, with MYDS's focus ring when it renders its own button.
 * That button is `type="button"`, so inside a form activating it submits
 * nothing and it is never the form's default button; a `type` you pass
 * still wins. With `asChild` it adds nothing: Slot appends classes without
 * merging them, so a default ring would override the child's own, and the
 * child keeps its own `type`.
 */
const TooltipTrigger: ForwardRefExoticComponent<
  ComponentProps<typeof Trigger>
> = forwardRef(({ asChild, className, ...props }, ref) => (
  <Trigger
    ref={ref}
    asChild={asChild}
    type={asChild ? undefined : "button"}
    className={
      asChild
        ? className
        : clx(
            "focus-visible:ring-fr-primary focus-visible:ring-3 focus-visible:outline-hidden",
            className,
          )
    }
    {...props}
  />
));
TooltipTrigger.displayName = Trigger.displayName;

interface TooltipContentProps
  extends
    ComponentProps<typeof Content>,
    ComponentPropsWithoutRef<typeof Portal> {}

const tooltip_content_cva = cva([
  "bg-bg-black-900 border-bg-black-900 shadow-context-menu text-txt-white min-w-[50px] max-w-[250px] rounded-sm border px-3 py-2 text-body-xs",
  "animate-in fade-in duration-200 origin-tooltip-origin",
  "data-[side=top]:-mb-1 data-[side=top]:-translate-y-1",
  "data-[side=bottom]:-mt-1 data-[side=bottom]:translate-y-1",
  "data-[side=right]:-ml-1 data-[side=right]:translate-x-1",
  "data-[side=left]:-mr-1 data-[side=left]:-translate-x-1",
]);

const TooltipContent: ForwardRefExoticComponent<TooltipContentProps> =
  forwardRef(
    (
      // eslint-disable-next-line  @typescript-eslint/no-unused-vars
      { className, asChild, children, container, forceMount, ...props },
      ref,
    ) => {
      const layerClass = useLayerClass();
      return (
        <Portal container={container} forceMount={forceMount}>
          <Content
            ref={ref}
            className={clx(tooltip_content_cva(), layerClass, className)}
            {...props}
          >
            {children}
            <TooltipArrow />
          </Content>
        </Portal>
      );
    },
  );

TooltipContent.displayName = Content.displayName;

const TooltipArrow: ForwardRefExoticComponent<ComponentProps<typeof Arrow>> =
  forwardRef(({ className, ...props }, ref) => (
    <Arrow
      ref={ref}
      className={clx("fill-bg-black-900", className)}
      {...props}
    />
  ));
TooltipArrow.displayName = Arrow.displayName;

export { Tooltip, TooltipContent, TooltipTrigger };
