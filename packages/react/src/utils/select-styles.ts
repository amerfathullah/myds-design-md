/**
 * The styles Select shares with Combobox. Internal: the public `utils` entry
 * doesn't re-export them.
 */
import { cva } from "class-variance-authority";

export const select_icon_cva = cva(["text-txt-black-900"], {
  variants: {
    size: {
      small: "size-4",
      medium: "size-5",
      large: "size-5",
    },
  },
});

// A circle, which widens for a count that doesn't fit. Its margins make up the
// trigger's line height, so a count leaves the trigger as tall as its text does.
export const select_counter_cva = cva(
  [
    "flex shrink-0 items-center justify-center bg-primary-600",
    "rounded-full px-1 text-white",
    "group-disabled:bg-bg-white-disabled group-disabled:text-inherit",
  ],
  {
    variants: {
      size: {
        small: "my-px h-4.5 min-w-4.5 text-body-sm",
        medium: "my-0.5 h-5 min-w-5 text-body-md",
        large: "my-px h-6 min-w-6 text-body-md",
      },
    },
    defaultVariants: {
      size: "small",
    },
  },
);

// The tick on a single control's picked option, on CheckCircleFillIcon. Its
// circle is near-black in light and white in dark, so the mark in it, which
// the icon fills white, takes `txt-white`, which turns dark in dark. An SVG
// keeps its own colours under forced colours, so these name the system's.
// `data-size` on the icon sets its size.
export const select_tick_cva = cva([
  "text-txt-black-900 [&_path:last-child]:fill-txt-white",
  "forced-colors:text-[CanvasText] forced-colors:[&_path:last-child]:fill-[Canvas]",
  "size-5 data-[size=small]:size-4",
]);

export const select_trigger_cva = cva(
  [
    "group inline-flex select-none items-center gap-1.5 focus-visible:outline-hidden rounded-md w-fit text-txt-black-900",
    // Keyboard focus only, so a click or tap shows no ring (#265)
    "focus-visible:ring-3 focus-visible:ring-fr-primary",
    "disabled:bg-bg-white-disabled disabled:text-txt-black-disabled disabled:border-transparent disabled:cursor-not-allowed",
  ],
  {
    variants: {
      variant: {
        outline: [
          // A field's border, 3:1 or more against the page (#582)
          "bg-bg-white border border-bg-black-500 shadow-button",
          "hover:bg-bg-white-hover hover:border-bg-black-700",
        ],
        ghost: [
          "bg-transparent border border-transparent",
          "hover:bg-bg-white-hover",
        ],
      },
      size: {
        small: "py-1.5 px-2.5 text-body-sm",
        medium: "py-2 px-3 text-body-md",
        large: "py-2.5 px-4 text-body-lg",
      },
    },
    defaultVariants: { variant: "outline", size: "small" },
  },
);

// The highlighted item, the one the arrow keys or the pointer move to, holds
// focus. Its `bg-washed-active` fill and `txt-black-900` text are under 3:1
// against the panel and a resting item, so it also draws a 3px inset
// `fr-primary` ring, which the list's scroll box can't clip (#270).
export const select_item_cva = cva(
  [
    "flex items-center w-full cursor-default select-none py-1.5 gap-2 font-medium focus:outline-hidden text-txt-black-700 rounded-xs",
    "data-[highlighted]:bg-bg-washed-active data-[highlighted]:text-txt-black-900",
    "data-[highlighted]:ring-3 data-[highlighted]:ring-inset data-[highlighted]:ring-fr-primary",
  ],
  {
    variants: {
      size: {
        small: "text-body-xs",
        medium: "text-body-sm",
        large: "text-body-md",
      },
      multiple: {
        false: "pl-2.5 pr-[38px]",
        true: "px-2.5",
      },
      disabled: {
        false: "",
        true: "bg-bg-white-disabled text-txt-black-disabled border-transparent cursor-not-allowed hover:bg-none",
      },
    },
    defaultVariants: { size: "small", multiple: false, disabled: false },
  },
);
