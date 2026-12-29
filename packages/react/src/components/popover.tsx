import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { clx } from "../utils";
import { useLayerClass } from "../utils/layer";
import { useBothRefs } from "../utils/set-ref";
import { takeEscapeOnReact18 } from "../utils/take-escape";

const Popover = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverAnchor = PopoverPrimitive.Anchor;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => {
  const layerRef = useBothRefs(ref, takeEscapeOnReact18);
  const layerClass = useLayerClass();
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={layerRef}
        align={align}
        sideOffset={sideOffset}
        className={clx(
          "border-otl-gray-200 bg-bg-dialog text-txt-black-900 shadow-context-menu data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 w-72 rounded-md border p-4 focus:outline-hidden",
          layerClass,
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
});
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

/** A tail that points at what the popover is about, outlined as it is */
const PopoverTail = () => (
  <PopoverPrimitive.Arrow asChild width={14} height={7}>
    <svg
      aria-hidden="true"
      viewBox="0 0 14 7"
      className="fill-bg-dialog stroke-otl-gray-200 -mt-px"
    >
      <path d="M0 0L7 6.5L14 0" />
    </svg>
  </PopoverPrimitive.Arrow>
);

export { Popover, PopoverAnchor, PopoverTrigger, PopoverContent, PopoverTail };
