import {
  ComponentProps,
  forwardRef,
  ForwardRefExoticComponent,
  FunctionComponent,
  JSXElementConstructor,
  LegacyRef,
  ReactElement,
  ReactNode,
  useContext,
} from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { clx } from "../utils";
import { composeEventHandlers } from "../utils/compose-event-handlers";
import { useDisabledGroup } from "../utils/disabled-group";
import { cva } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { sharedContext } from "../utils/registry";

/*========================================================================================================================*/

interface TabsProps extends ComponentProps<typeof TabsPrimitive.Root> {
  variant?: "pill" | "enclosed" | "line";
  size?: "small" | "medium";
}

const TabsContext = sharedContext<TabsProps>("TabsContext", {
  variant: "line",
  size: "small",
});

/*========================================================================================================================*/

const Tabs: ForwardRefExoticComponent<TabsProps> = forwardRef((props, ref) => (
  <TabsContext.Provider value={props}>
    <TabsPrimitive.Root ref={ref} {...props} />
  </TabsContext.Provider>
));
Tabs.displayName = TabsPrimitive.Root.displayName;

/*========================================================================================================================*/

const tabs_list_cva = cva(
  "relative flex flex-row items-center space-x-1 justify-start font-medium py-1",
  {
    variants: {
      variant: {
        pill: "bg-transparent rounded-full",
        enclosed: "bg-bg-washed rounded-md",
        // The baseline is a border, not a background, which forced colours
        // would paint as Canvas (#318)
        line: "before:h-0 before:absolute before:-bottom-[9px] before:border-b before:border-otl-gray-200 before:left-0 before:right-0",
      },
      width: {
        full: "w-full",
        fit: "w-fit",
      },
    },
    defaultVariants: {
      variant: "line",
    },
  },
);

interface TabsListProps extends ComponentProps<typeof TabsPrimitive.List> {
  width?: "fit" | "full";
}

const TabsList: ForwardRefExoticComponent<TabsListProps> = forwardRef(
  ({ className, width = "fit", ...props }, ref) => {
    const { variant } = useContext(TabsContext);
    const group = useDisabledGroup("tablist", ref);

    return (
      <TabsPrimitive.List
        {...group}
        className={tabs_list_cva({ variant, width, className })}
        {...props}
      />
    );
  },
);
TabsList.displayName = TabsPrimitive.List.displayName;

/*========================================================================================================================*/

const tabs_trigger_cva = cva(
  [
    "relative flex gap-1 items-center text-txt-black-500 hover:text-txt-black-900 data-[state=active]:text-txt-black-900 focus-visible:outline-hidden border border-transparent",
    "focus-visible:ring-2 focus-visible:ring-fr-primary",
    // Forced colours paint the `line` bar and the `pill` and `enclosed` fills
    // as Canvas, so a 2px line under the label marks the active tab there. It
    // is a border, which forced colours paint even while it's transparent, as
    // they paint `outline-hidden`'s outline (#318). Normal colours show it on
    // `pill` and `enclosed`, whose fills are under 3:1: those variants colour
    // it `txt-primary` (#503). On `line`, whose bar is enough, it stays
    // transparent.
    "after:absolute after:bottom-0.5 after:h-0 after:border-transparent data-[state=active]:after:border-b-2",
  ],
  {
    variants: {
      variant: {
        pill: [
          "bg-transparent data-[state=active]:bg-bg-washed-active transition-colors rounded-full",
          "data-[state=active]:after:border-txt-primary",
        ],
        enclosed: [
          "data-[state=active]:bg-bg-dialog-active rounded-md transition-[border] data-[state=active]:border-otl-gray-200",
          "data-[state=active]:after:border-txt-primary",
          // "before:h-auto before:w-[1px] before:content-[''] before:absolute before:-left-1 before:bg-otl-gray-300 before:first-of-type:hidden",
        ],
        line: "rounded-md before:h-0.5 before:content-[''] before:absolute before:-bottom-2.5 before:left-0 before:right-0 data-[state=active]:before:bg-primary-600 before:transition-all before:duration-200",
      },
      size: {
        small: "text-body-sm py-1.5 px-2.5 after:inset-x-2.5",
        medium: "text-body-md py-2 px-3 after:inset-x-3",
      },
    },
    compoundVariants: [
      {
        variant: "line",
        size: "small",
        className: "before:mx-2.5",
      },
      {
        variant: "line",
        size: "medium",
        className: "before:mx-3",
      },
    ],
    defaultVariants: {
      variant: "line",
      size: "small",
    },
  },
);

const TabsTrigger: ForwardRefExoticComponent<
  ComponentProps<typeof TabsPrimitive.TabsTrigger>
> = forwardRef(({ className, onMouseDown, ...props }, ref) => {
  const { variant, size } = useContext(TabsContext);
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={tabs_trigger_cva({ variant, size, className })}
      {...props}
      // Radix focuses a pressed trigger by script, which browsers match with
      // `:focus-visible` unless the last focus came from the mouse, so a
      // click would ring it. On the press Radix focuses on, the trigger
      // focuses itself first, without `:focus-visible` (#265). The author's
      // `onMouseDown` runs first; a `preventDefault()` in it skips this, as it
      // skips Radix's own handler.
      onMouseDown={composeEventHandlers(onMouseDown, (event) => {
        if (!props.disabled && event.button === 0 && !event.ctrlKey)
          event.currentTarget.focus({ focusVisible: false });
      })}
    />
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

/*========================================================================================================================*/

const tab_icon_cva = cva(
  "block shrink-0 stroke-inherit text-inherit stroke-[1.5px]",
  {
    variants: {
      size: {
        small: "size-4",
        medium: "size-5",
      },
    },
    defaultVariants: {
      size: "small",
    },
  },
);

interface TabsIconProps {
  children: ReactElement<any, string | JSXElementConstructor<any>>;
}

const TabsIcon: FunctionComponent<TabsIconProps> = ({ children }) => {
  const { size } = useContext(TabsContext);

  return <Slot className={clx(tab_icon_cva({ size }))}>{children}</Slot>;
};

TabsIcon.displayName = "TabsIcon";
/*========================================================================================================================*/

interface TabsCounterProps extends ComponentProps<"span"> {
  children: ReactNode;
  ref?: LegacyRef<HTMLSpanElement>;
}

const TabsCounter: ForwardRefExoticComponent<TabsCounterProps> = forwardRef(
  ({ children, className, ...props }, ref) => {
    const { size } = useContext(TabsContext);
    return (
      <span
        ref={ref}
        className={clx(
          size === "medium" && "text-body-md",
          size === "small" && "text-body-sm",
          "text-txt-primary",
          className,
        )}
        {...props}
      >
        {children}
      </span>
    );
  },
);

TabsCounter.displayName = "TabsCounter";

/*========================================================================================================================*/

const TabsContent: ForwardRefExoticComponent<
  ComponentProps<typeof TabsPrimitive.Content>
> = forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={clx(
      "text-txt-black-700 focus-visible:ring-fr-primary focus-visible:ring-3 focus-visible:outline-hidden",
      className,
    )}
    {...props}
  />
));

TabsContent.displayName = TabsPrimitive.Content.displayName;

/*========================================================================================================================*/

export { Tabs, TabsIcon, TabsCounter, TabsList, TabsTrigger, TabsContent };
