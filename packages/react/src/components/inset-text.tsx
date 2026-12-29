import { Slot } from "@radix-ui/react-slot";
import {
  ComponentProps,
  forwardRef,
  ForwardRefExoticComponent,
  ReactNode,
} from "react";
import { clx } from "../utils";

const inset =
  "border-otl-gray-300 font-body text-body-md text-txt-black-700 border-l-4 py-2 pl-3.5 font-medium";

interface InsetTextProps extends ComponentProps<"div"> {
  /** Renders its child, such as a `<p>`, in place of the `<div>` */
  asChild?: boolean;
}

/** Text set apart from what's around it by a bar on its left */
const InsetText: ForwardRefExoticComponent<InsetTextProps> = forwardRef(
  ({ asChild, className, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return <Comp ref={ref} className={clx(inset, className)} {...props} />;
  },
);
InsetText.displayName = "InsetText";

interface BlockQuoteProps extends ComponentProps<"figure"> {
  /** Who said or wrote it, shown under the quote after a dash */
  author?: ReactNode;
  /** The address of what it's quoted from. It isn't shown. */
  cite?: string;
}

/** Inset text that quotes someone. Its children are the quote. */
const BlockQuote: ForwardRefExoticComponent<BlockQuoteProps> = forwardRef(
  ({ author, children, cite, className, ...props }, ref) => (
    <figure ref={ref} className={clx(inset, className)} {...props}>
      <blockquote cite={cite}>{children}</blockquote>
      {author != null && (
        <figcaption className="text-body-sm text-txt-black-500 mt-2 font-normal">
          – {author}
        </figcaption>
      )}
    </figure>
  ),
);
BlockQuote.displayName = "BlockQuote";

export { InsetText, BlockQuote };
