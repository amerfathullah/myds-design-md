import { ComponentProps, forwardRef, ForwardRefExoticComponent } from "react";
import { ChevronRightFillIcon } from "../icons/chevron-right-fill";
import { clx } from "../utils";

/**
 * Text that a person opens when they need it, on the browser's own
 * `<details>`: it works before the page's script has loaded, and the browser's
 * find in page looks inside it.
 */
const Details: ForwardRefExoticComponent<ComponentProps<"details">> =
  forwardRef(({ className, ...props }, ref) => (
    <details ref={ref} className={clx("font-body", className)} {...props} />
  ));
Details.displayName = "Details";

/** What opens and closes the Details: its whole row, with a chevron */
const DetailsTrigger: ForwardRefExoticComponent<ComponentProps<"summary">> =
  forwardRef(({ className, children, ...props }, ref) => (
    <summary
      ref={ref}
      className={clx(
        "text-body-md text-txt-primary flex cursor-pointer list-none rounded-xs py-2 font-medium select-none [&::-webkit-details-marker]:hidden",
        "focus-visible:ring-fr-primary focus-visible:ring-3 focus-visible:outline-hidden",
        // The text alone is underlined, not the chevron
        "hover:[&>span]:underline",
        className,
      )}
      {...props}
    >
      <ChevronRightFillIcon
        aria-hidden="true"
        // The 18px gutter is the content's indent. Half of what the icon is
        // wider than its triangle sticks out on the left.
        className="motion-easeoutback-medium mr-0.5 -ml-1 h-6 w-5 shrink-0 transition-transform in-[details[open]>summary]:rotate-90 motion-reduce:transition-none"
      />
      <span className="min-w-0">{children}</span>
    </summary>
  ));
DetailsTrigger.displayName = "DetailsTrigger";

/** What the Details hides until it's opened */
const DetailsContent: ForwardRefExoticComponent<ComponentProps<"div">> =
  forwardRef(({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={clx(
        "border-otl-gray-300 text-body-md text-txt-black-700 border-l-4 py-2 pl-3.5 font-medium",
        className,
      )}
      {...props}
    />
  ));
DetailsContent.displayName = "DetailsContent";

export { Details, DetailsTrigger, DetailsContent };
