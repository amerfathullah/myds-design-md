import { Slot, Slottable } from "@radix-ui/react-slot";
import { ComponentProps, forwardRef, ForwardRefExoticComponent } from "react";
import { ArrowBackIcon } from "../icons/arrow-back";
import { clx } from "../utils";

interface BacklinkProps extends ComponentProps<"a"> {
  /** Renders its child, such as a router's link, in place of the `<a>` */
  asChild?: boolean;
  /**
   * What it says: "Back", or "Back to" and the title of the page it goes to
   * @default "Back"
   */
  children?: ComponentProps<"a">["children"];
}

/**
 * A link to the page before this one, or the one above it. Put it at the top
 * of the page, over the title.
 */
const Backlink: ForwardRefExoticComponent<BacklinkProps> = forwardRef(
  ({ asChild, children = "Back", className, ...props }, ref) => {
    const Comp = asChild ? Slot : "a";
    return (
      <Comp
        ref={ref}
        className={clx(
          // As a flex container, its underline is the text's, not the arrow's
          "text-body-sm text-txt-primary font-body inline-flex w-fit items-center gap-1.5 rounded-xs font-medium transition-colors hover:underline",
          "focus-visible:ring-fr-primary focus-visible:ring-3 focus-visible:outline-hidden",
          className,
        )}
        {...props}
      >
        <ArrowBackIcon aria-hidden="true" className="size-4 shrink-0" />
        <Slottable>{children}</Slottable>
      </Comp>
    );
  },
);
Backlink.displayName = "Backlink";

export { Backlink };
