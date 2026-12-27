import { ComponentProps, FC, useRef } from "react";
import { clx } from "../utils";
import { Button } from "./button";
import { DialogBody, DialogClose, DialogContent } from "./dialog";

type CalendarDialogBodyProps = Omit<
  ComponentProps<typeof DialogBody>,
  "closeLabel" | "hideClose"
> & {
  /** The text of the button that closes the dialog */
  closeLabel: string;
  /** Classes of the box around the calendar */
  contentClassName?: string;
};

/**
 * The dialog a date picker's calendar opens in below `lg:`: the calendar, then
 * a button that closes it without a pick (#485). DialogBody's own cross would
 * cover the calendar's next button. The dialog is never taller than the
 * screen: there the calendar scrolls, and the button stays in view.
 */
const CalendarDialogBody: FC<CalendarDialogBodyProps> = ({
  children,
  className,
  closeLabel,
  contentClassName,
  onOpenAutoFocus,
  ...props
}) => {
  const content = useRef<HTMLDivElement>(null);

  return (
    <DialogBody
      {...props}
      hideClose
      className={clx("max-h-[calc(100dvh-36px)]", className)}
      onOpenAutoFocus={(event) => {
        onOpenAutoFocus?.(event);
        // The calendar focuses its day without scrolling, and on a short
        // screen the day can be past the end of the scroll box
        const { activeElement } = document;
        if (activeElement && content.current?.contains(activeElement))
          activeElement.scrollIntoView({ block: "nearest" });
      }}
    >
      <DialogContent
        ref={content}
        // The keyboard scrolls a day 4px clear of the box's top or bottom,
        // room for its focus ring
        className={clx(
          "min-h-0 scroll-py-1 overflow-y-auto p-0",
          contentClassName,
        )}
      >
        {children}
      </DialogContent>
      <div className="border-otl-gray-200 w-full border-t p-3">
        <DialogClose>
          <Button
            variant="default-outline"
            size="medium"
            className="w-full justify-center"
          >
            {closeLabel}
          </Button>
        </DialogClose>
      </div>
    </DialogBody>
  );
};
CalendarDialogBody.displayName = "CalendarDialogBody";

export { CalendarDialogBody };
