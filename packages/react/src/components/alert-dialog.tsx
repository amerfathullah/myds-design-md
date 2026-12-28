import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogIcon,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "./dialog";
import {
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  WarningDiamondIcon,
} from "../icons";
import {
  ComponentProps,
  forwardRef,
  ForwardRefExoticComponent,
  FunctionComponent,
  useContext,
} from "react";
import { clx } from "../utils";
import { sharedContext } from "../utils/registry";

const AlertDialogTrigger = DialogTrigger;
const AlertDialogTitle: typeof DialogTitle = DialogTitle;
const AlertDialogDescription: ForwardRefExoticComponent<
  ComponentProps<typeof DialogDescription>
> = forwardRef(({ children, className, ...props }, ref) => {
  return (
    <DialogDescription ref={ref} className={clx("pt-2", className)} {...props}>
      {children}
    </DialogDescription>
  );
});
const AlertDialogClose = DialogClose;

interface AlertDialogContextProps {
  variant: "default" | "success" | "info" | "warning" | "danger";
}

const AlertDialogContext = sharedContext<AlertDialogContextProps>(
  "AlertDialogContext",
  {
    variant: "default",
  },
);

interface AlertDialogProps
  extends ComponentProps<typeof Dialog>, Partial<AlertDialogContextProps> {}

const AlertDialog: FunctionComponent<AlertDialogProps> = ({
  variant = "default",
  ...props
}) => {
  return (
    <AlertDialogContext.Provider value={{ variant }}>
      <Dialog {...props} />
    </AlertDialogContext.Provider>
  );
};
type AlertDialogActionProps = Omit<
  ComponentProps<typeof DialogFooter>,
  "border"
>;

const AlertDialogAction: ForwardRefExoticComponent<AlertDialogActionProps> =
  forwardRef(({ children, className, ...props }, ref) => {
    return (
      <DialogFooter
        ref={ref}
        // It scrolls with the message, unlike a Dialog's footer (ADR-0025)
        className={clx("static px-0 pb-0", className)}
        {...props}
      >
        {children}
      </DialogFooter>
    );
  });

const AlertDialogContent: ForwardRefExoticComponent<
  Omit<ComponentProps<typeof DialogBody>, "size">
> = forwardRef(({ children, className, ...props }, ref) => {
  const { variant } = useContext(AlertDialogContext);

  const map = {
    default: {
      variant: "default",
      icon: null,
    },
    success: {
      variant: "success",
      icon: <CheckCircleIcon aria-hidden="true" />,
    },
    info: {
      variant: "primary",
      icon: <InfoIcon aria-hidden="true" />,
    },
    warning: {
      variant: "warning",
      icon: <WarningCircleIcon aria-hidden="true" />,
    },
    danger: {
      variant: "danger",
      icon: <WarningDiamondIcon aria-hidden="true" />,
    },
  } as const;

  // JavaScript, or a cast, can pass any value, so whatever isn't one of the
  // map's own keys, such as `null` or `"toString"`, renders as `default`
  const known = Object.prototype.hasOwnProperty.call(map, variant);
  const { variant: iconVariant, icon } = map[known ? variant : "default"];

  // An alert dialog asks the user to respond to an important message, so its
  // role is `alertdialog`, whatever its Variant (ADR-0017). It goes before
  // `{...props}`, so a `role` the author passes replaces it, e.g.
  // `role="dialog"` for a form.
  return (
    <DialogBody
      ref={ref}
      role="alertdialog"
      className={clx("sm:max-w-[400px]", className)}
      {...props}
    >
      <DialogContent className="py-6">
        {icon && (
          <DialogIcon variant={iconVariant} className="mb-4">
            {icon}
          </DialogIcon>
        )}
        <div
          className={
            clx(
              // With no icon above it, the first text is beside the close cross,
              // so it wraps clear of the cross: 38px wide and tall, 16px from
              // the corner, where the text is 24px in
              !icon &&
                !props.hideClose &&
                "before:float-right before:h-8 before:w-10 before:content-['']",
            ) || undefined
          }
        >
          {children}
        </div>
      </DialogContent>
    </DialogBody>
  );
});

AlertDialog.displayName = "AlertDialog";
AlertDialogContent.displayName = "AlertDialogContent";
AlertDialogDescription.displayName = "AlertDialogDescription";
AlertDialogAction.displayName = "AlertDialogAction";
AlertDialogClose.displayName = "AlertDialogClose";
AlertDialogTitle.displayName = "AlertDialogTitle";
AlertDialogTrigger.displayName = "AlertDialogTrigger";

export {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogClose,
  AlertDialogTitle,
  AlertDialogTrigger,
};
