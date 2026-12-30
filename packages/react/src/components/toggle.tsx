import React, { useContext, useId } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clx } from "../utils";
import { sharedContext } from "../utils/registry";

// The visual track. The native checkbox before it, marked `peer`, is the
// switch, so the track follows its state: its keyboard focus
// (`peer-focus-visible:`), so a click or tap on the track shows no ring
// (#265), and its disabled state (`peer-disabled:`), which a disabled
// `<fieldset>` sets as well as the `disabled` prop.
const thumbVariants = cva(
  [
    "block bg-otl-gray-200 hover:bg-otl-gray-300 data-[state=checked]:bg-primary-600 data-[state=checked]:hover:bg-primary-700 cursor-pointer rounded-full transition-colors duration-200 z-10",
    // Under forced colours, which drop the ring, `outline-hidden` draws an
    // outline instead
    "peer-focus-visible:ring-3 peer-focus-visible:ring-fr-primary peer-focus-visible:outline-hidden",
    // Checked, the track is filled, so the ring is 2px, outside a 2px fr-gap
    // band that separates it from the fill
    "peer-focus-visible:data-[state=checked]:ring-2 peer-focus-visible:data-[state=checked]:ring-offset-2 peer-focus-visible:data-[state=checked]:ring-offset-fr-gap",
    "before:content-[''] before:left-[3px] before:bottom-[3px] before:bg-white before:absolute before:rounded-full before:transition-all before:duration-200",
    "peer-disabled:data-[state=checked]:bg-bg-primary-disabled peer-disabled:data-[state=checked]:hover:bg-bg-primary-disabled peer-disabled:cursor-not-allowed peer-disabled:data-[state=checked]:before:bg-bg-white",
    "peer-disabled:data-[state=unchecked]:bg-bg-washed peer-disabled:data-[state=unchecked]:before:bg-bg-white",
    // Off, the track is faint, so its border shows it, at 3:1 or more against
    // the page. On or disabled, the border is transparent (#520)
    "border border-bg-black-500 hover:border-bg-black-700 data-[state=checked]:border-transparent peer-disabled:border-transparent peer-disabled:hover:border-transparent",
    // Forced colours paint the track and the thumb as Canvas, but borders in
    // the text colour, transparent ones too, so borders draw both there: they
    // outline the track and fill the thumb, and, checked, fill the track and
    // leave the thumb Canvas. GrayText, a system colour, stays as it is there,
    // so a disabled switch looks disabled; the track has no text to colour
    // (#334)
    "before:border-transparent data-[state=checked]:before:border-0 peer-disabled:text-[color:GrayText]",
  ],
  {
    variants: {
      size: {
        small:
          "h-[16px] w-[24px] data-[state=checked]:border-8 before:size-[10px] before:border-[5px] data-[state=checked]:before:translate-x-2",
        medium:
          "h-[20px] w-[30px] data-[state=checked]:border-10 before:size-[14px] before:border-[7px] data-[state=checked]:before:translate-x-[10px]",
        large:
          "h-[24px] w-[36px] data-[state=checked]:border-12 before:size-[18px] before:border-[9px] data-[state=checked]:before:translate-x-3",
      },
    },
    defaultVariants: {
      size: "medium",
    },
  },
);

interface ToggleContextType extends VariantProps<typeof thumbVariants> {
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  id: string;
}

const ToggleContext = sharedContext<ToggleContextType | undefined>(
  "ToggleContext",
  undefined,
);

export interface ToggleProps extends VariantProps<typeof thumbVariants> {
  /**
   * The switch's id: the id of ToggleThumb's checkbox, so a `<Label htmlFor>`
   * with this id names the switch. Without it, the switch gets a unique id.
   */
  id?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

const Toggle: React.FC<ToggleProps> = ({
  id,
  defaultChecked = false,
  checked,
  onCheckedChange,
  size = "medium",
  disabled = false,
  className = "",
  children,
}) => {
  const generatedId = useId();
  const [_checked, set_checked] = React.useState(
    checked || defaultChecked || false,
  );

  React.useEffect(() => {
    if (checked === undefined) return;
    set_checked(checked);
  }, [checked]);

  const handleChange = () => {
    if (disabled) return;

    set_checked(!_checked);
    onCheckedChange?.(!_checked);
  };

  return (
    <ToggleContext.Provider
      value={{
        checked: _checked,
        disabled,
        size,
        onChange: handleChange,
        id: id || generatedId,
      }}
    >
      {/* Not focusable: a mouse press on a disabled switch, or on the blank
          part of this row, focuses nothing, as on any other text. The
          checkbox takes focus when a click on the track completes. */}
      <div
        className={clx("flex items-start justify-between gap-2.5", className)}
      >
        {children}
      </div>
    </ToggleContext.Provider>
  );
};
Toggle.displayName = "Toggle";

export interface ToggleThumbProps {
  /**
   * Classes for the track. The track follows the switch's keyboard focus, so
   * style its focus with `peer-focus-visible:`, not `focus:` or
   * `peer-focus:`.
   */
  className?: string;
  /**
   * Accessible name of the switch, when no `<Label htmlFor>` names it. Screen
   * readers announce it; it isn't shown. Set it in your site's language, e.g.
   * `"Pemberitahuan e-mel"`. The switch has no default name.
   */
  "aria-label"?: string;
  /**
   * The id of an element whose text names the switch, in place of
   * `aria-label`.
   */
  "aria-labelledby"?: string;
  /**
   * The id of an element whose text describes the switch, such as a hint
   * under its label.
   */
  "aria-describedby"?: string;
}

const ToggleThumb: React.FC<ToggleThumbProps> = ({
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
}) => {
  const context = useContext(ToggleContext);
  if (!context) throw new Error("ToggleThumb must be used within Toggle");

  // Space toggles a checkbox natively. Enter toggles it too, as it did, and
  // never submits an enclosing form. It clicks the checkbox, so it fires the
  // same events as Space, and does nothing while the checkbox is disabled, by
  // the `disabled` prop or by a disabled `<fieldset>`.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.currentTarget.click();
  };

  // The checkbox is the switch: the one element that takes focus, named by a
  // `<Label htmlFor>` or the aria props. A click on the track reaches it
  // through the label around them. The focused checkbox draws no outline of
  // its own; the track rings instead.
  return (
    <label className="relative inline-block">
      <input
        id={context.id}
        type="checkbox"
        role="switch"
        className="peer sr-only focus-visible:outline-hidden"
        checked={context.checked}
        onChange={context.onChange}
        onKeyDown={handleKeyDown}
        disabled={context.disabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
      />
      <span
        aria-hidden="true"
        className={clx(thumbVariants({ size: context.size }), className)}
        data-state={context.checked ? "checked" : "unchecked"}
      />
    </label>
  );
};
ToggleThumb.displayName = "ToggleThumb";

export { Toggle, ToggleThumb };
