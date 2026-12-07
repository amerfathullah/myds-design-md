import {
  Children,
  ComponentProps,
  ForwardRefExoticComponent,
  ReactNode,
  forwardRef,
  isValidElement,
  useContext,
  useMemo,
} from "react";
import { cva, VariantProps } from "class-variance-authority";
import { clx } from "../utils";
import { Slot } from "@radix-ui/react-slot";
import { sharedContext } from "../utils/registry";

type InputContextProps = {
  size: "small" | "medium" | "large" | null;
};

const InputContext = sharedContext<InputContextProps>("InputContext", {
  size: "small",
});

interface InputProps
  extends Omit<ComponentProps<"input">, "size">,
    VariantProps<typeof input_cva> {
  prepend?: ReactNode;
  append?: ReactNode;
  children?: ReactNode;
  /** Sets the input's `aria-invalid`, which shows the error styling */
  invalid?: boolean | null;
}

const input_cva = cva(
  [
    "bg-bg-white border border-transparent focus:outline-hidden box-border rounded-md",
    "placeholder:text-txt-black-500 text-txt-black-700 transition-colors w-full",
    "focus:ring-3 focus:ring-fr-primary focus:border-otl-primary-300",
    // The input's aria-invalid, which the invalid prop sets, picks the error
    // styling, so it matches what assistive technology announces. Tailwind
    // writes aria- after focus:, so a focused invalid input keeps its danger
    // border and rings fr-danger. Only the input turns red, not the wrapper
    // or the addons, as the guideline keeps fixed text unhighlighted
    "aria-invalid:border-otl-danger-300 aria-invalid:ring-fr-danger",
    "disabled:bg-bg-washed disabled:cursor-not-allowed disabled:text-txt-black-disabled",
    "data-[has-prepend=true]:rounded-l-none data-[has-append=true]:rounded-r-none",
    "data-[has-left-icon=true]:pl-10 data-[has-right-icon=true]:pr-10",
    // An InputIcon marks the element it renders with the side it draws on, so
    // the field makes room beside a later sibling with that mark, however the
    // InputIcon is composed: in a Fragment, an array or a component of the
    // app's own. It's in the server's markup, before the page hydrates
    "has-[~[data-input-icon=left]]:pl-10 has-[~[data-input-icon=right]]:pr-10",
  ],
  {
    variants: {
      size: {
        small: "py-1.5 px-3 text-body-sm",
        medium: "py-2 px-3 text-body-md",
        large: "py-2.5 px-3.5 text-body-lg",
      },
    },
    defaultVariants: {
      size: "small",
    },
  },
);

const Input: ForwardRefExoticComponent<InputProps> = forwardRef(
  (
    { className, prepend, append, children, size = "small", invalid, ...props },
    ref,
  ) => {
    // The side each direct child draws on: the `position` it's given, or
    // InputIcon's default, left, for an InputIcon given none. The data
    // attributes report only these; the field's padding also follows the
    // mark each InputIcon puts on the element it renders
    const has_icon = useMemo(() => {
      const sides = Children.toArray(children).map((child) => {
        if (!isValidElement<{ position?: unknown }>(child)) return undefined;
        const { position } = child.props;
        return position === undefined && isInputIcon(child.type)
          ? "left"
          : position;
      });
      return { left: sides.includes("left"), right: sides.includes("right") };
    }, [children]);

    return (
      <div
        // `isolate` keeps a focused InputAddon's lift inside the Input, so it
        // doesn't paint over a page's sticky header or a pinned column
        className={clx(
          "border-otl-gray-200 relative isolate rounded-md border",
          className,
        )}
      >
        <div className="flex w-full flex-row">
          <InputContext.Provider value={{ size }}>
            {prepend}
            <div className="relative w-full">
              <input
                ref={ref}
                className={input_cva({ size })}
                data-has-prepend={!!prepend}
                data-has-append={!!append}
                data-has-left-icon={has_icon.left}
                data-has-right-icon={has_icon.right}
                aria-invalid={invalid ?? undefined}
                {...props}
              />
              {children}
            </div>
            {append}
          </InputContext.Provider>
        </div>
      </div>
    );
  },
);
Input.displayName = "Input";

/*========================================================================================================================*/

const input_addon_cva = cva(
  [
    "flex items-center",
    "border border-transparent box-border",
    "[&:not(:last-child)]:border-r-otl-gray-200 [&:not(:first-child)]:border-l-otl-gray-200",
    // Lifted while anything in it has focus, so the field, which is
    // positioned and comes after a prepended addon, doesn't paint over the
    // ring or forced-colours outline of a Button passed through `asChild`
    // or a control nested in it (#283)
    "focus-within:relative focus-within:z-10",
  ],
  {
    variants: {
      size: {
        small: "py-1.5 px-3 text-body-sm",
        medium: "py-2 px-3 text-body-md",
        large: "py-2.5 px-3.5 text-body-md",
      },
    },
  },
);

interface InputAddonProps extends ComponentProps<"div"> {
  asChild?: boolean;
}

const InputAddon: ForwardRefExoticComponent<InputAddonProps> = forwardRef(
  ({ className, asChild = false, ...props }, ref) => {
    const { size } = useContext(InputContext);
    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={ref}
        className={input_addon_cva({ size, className })}
        {...props}
      />
    );
  },
);

InputAddon.displayName = "InputAddon";

/*========================================================================================================================*/

const input_icon_cva = cva(["absolute top-0 bottom-0 my-auto"], {
  variants: {
    size: {
      small: "size-4.5",
      medium: "size-5",
      large: "size-6",
    },
    position: {
      left: "left-3",
      right: "right-3",
    },
  },
  defaultVariants: {
    position: "left",
  },
});

interface InputIconProps extends ComponentProps<"div"> {
  /**
   * The side of the field the icon sits on
   * @default "left"
   */
  position?: "left" | "right";
}

// The `require` and `import` builds each make their own InputIcon, as a
// second install does, so Input can't tell an InputIcon by identity. Each
// copy marks its own with this key instead, and `Symbol.for` gives every copy
// the same key (#119, #235). The mark names the InputIcon that carries it,
// since styled-components and hoist-non-react-statics copy it onto a wrapper,
// which isn't an InputIcon.
const input_icon_mark = Symbol.for("@amerfathullah/myds-react/InputIcon");

const isInputIcon = (type: unknown) =>
  typeof type === "object" &&
  type !== null &&
  (type as Record<symbol, unknown>)[input_icon_mark] === type;

const InputIcon: ForwardRefExoticComponent<InputIconProps> = forwardRef(
  ({ className, position = "left", ...props }, ref) => {
    const { size } = useContext(InputContext);

    return (
      <Slot
        ref={ref}
        className={input_icon_cva({ position, size, className })}
        // The side it draws on, which pads Input's field on that side
        data-input-icon={position}
        {...props}
      />
    );
  },
);

InputIcon.displayName = "InputIcon";
Object.defineProperty(InputIcon, input_icon_mark, { value: InputIcon });

/*========================================================================================================================*/

export { Input, InputAddon, InputIcon };
