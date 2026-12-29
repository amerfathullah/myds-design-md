import { Slot } from "@radix-ui/react-slot";
import { cva, VariantProps } from "class-variance-authority";
import { ComponentProps, forwardRef, ForwardRefExoticComponent } from "react";
import { clx } from "../utils";

const panel_cva = cva(
  "font-body flex w-full flex-col items-center gap-4 rounded-md px-6 py-10 text-center text-white shadow-button",
  {
    variants: {
      // The same fills in both themes, 4.9:1 or more under the white text
      variant: {
        info: "bg-primary-700",
        success: "bg-success-700",
        warning: "bg-warning-700",
        danger: "bg-danger-700",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

interface PanelProps
  extends ComponentProps<"div">, VariantProps<typeof panel_cva> {}

/**
 * A filled box for the one thing a page is there to say, such as that an
 * application was received, with its reference number
 */
const Panel: ForwardRefExoticComponent<PanelProps> = forwardRef(
  ({ className, variant, ...props }, ref) => (
    <div
      ref={ref}
      className={clx(panel_cva({ variant }), className)}
      {...props}
    />
  ),
);
Panel.displayName = "Panel";

/** An icon over the title. Its child is the icon, which it hides from
 * assistive technology, as the title says the same. */
const PanelIcon: ForwardRefExoticComponent<ComponentProps<typeof Slot>> =
  forwardRef(({ className, ...props }, ref) => (
    <Slot
      ref={ref}
      aria-hidden="true"
      className={clx("size-10 shrink-0", className)}
      {...props}
    />
  ));
PanelIcon.displayName = "PanelIcon";

interface PanelTitleProps extends ComponentProps<"h2"> {
  /** Renders its child, such as an `<h1>`, in place of the `<h2>` */
  asChild?: boolean;
}

/** The panel's title: an `<h2>`, or with `asChild`, the heading in it */
const PanelTitle: ForwardRefExoticComponent<PanelTitleProps> = forwardRef(
  ({ asChild, className, ...props }, ref) => {
    const Comp = asChild ? Slot : "h2";
    return (
      <Comp
        ref={ref}
        className={clx(
          "font-body text-body-3xl font-semibold text-balance text-white",
          className,
        )}
        {...props}
      />
    );
  },
);
PanelTitle.displayName = "PanelTitle";

/** Holds a PanelLabel and its PanelDetail together */
const PanelContent: ForwardRefExoticComponent<ComponentProps<"div">> =
  forwardRef(({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={clx("text-body-md flex max-w-full flex-col gap-1", className)}
      {...props}
    />
  ));
PanelContent.displayName = "PanelContent";

// Its parts name the white too, as a site may colour every `<p>` and heading

/** What the detail under it is, such as "Your reference number:" */
const PanelLabel: ForwardRefExoticComponent<ComponentProps<"p">> = forwardRef(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={clx("text-body-md text-white", className)}
      {...props}
    />
  ),
);
PanelLabel.displayName = "PanelLabel";

const panel_detail_cva = cva("font-semibold wrap-break-word text-white", {
  variants: {
    size: { medium: "text-body-xl", large: "text-body-5xl" },
  },
  defaultVariants: { size: "medium" },
});

interface PanelDetailProps
  extends ComponentProps<"p">, VariantProps<typeof panel_detail_cva> {}

/**
 * The detail itself. `size="large"` is for a number people write down or read
 * out, such as a reference number.
 */
const PanelDetail: ForwardRefExoticComponent<PanelDetailProps> = forwardRef(
  ({ className, size, ...props }, ref) => (
    <p
      ref={ref}
      className={clx(panel_detail_cva({ size }), className)}
      {...props}
    />
  ),
);
PanelDetail.displayName = "PanelDetail";

export { Panel, PanelIcon, PanelTitle, PanelContent, PanelLabel, PanelDetail };
