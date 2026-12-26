import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogClose,
} from "@amerfathullah/myds-react/alert-dialog";
import { Button } from "@amerfathullah/myds-react/button";
import { DialogBody } from "@amerfathullah/myds-react/dialog";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { createStory } from "../utils";

type Variant = NonNullable<ComponentProps<typeof AlertDialog>["variant"]>;

// Each Variant's title and description. Screen readers get neither the icon
// nor its colour, so one of the two says what kind of message it is
// (ADR-0013).
const text: Record<Variant, [title: string, description: string]> = {
  default: [
    "Adakah anda pasti?",
    "Perubahan ini akan dipaparkan kepada semua pengguna.",
  ],
  info: [
    "Maklumat: Permohonan sedang disemak",
    "Kami akan menghantar e-mel kepada anda apabila keputusan dibuat.",
  ],
  success: ["Berjaya: Data disimpan", "Perubahan anda telah disimpan."],
  warning: [
    "Amaran: Tetapan akan berubah",
    "Mengubah tetapan ini akan mempengaruhi cara perisian anda berfungsi. Adakah anda mahu meneruskan?",
  ],
  danger: [
    "Padam data ini?",
    "Tindakan ini akan memadamkan data secara kekal dan tidak dapat dikembalikan. Adakah anda mahu meneruskan?",
  ],
};

/**
 * ### Overview
 * A dialog that displays a message with an optional action.
 *
 * ### Usage
 * ```tsx
 * import {
 *   AlertDialog,
 *   AlertDialogAction,
 *   AlertDialogClose,
 *   AlertDialogContent,
 *   AlertDialogDescription,
 *   AlertDialogTitle,
 *   AlertDialogTrigger,
 * } from "@amerfathullah/myds-react/alert-dialog";
 * import { Button } from "@amerfathullah/myds-react/button";
 *
 * <AlertDialog variant="success">
 *   <AlertDialogTrigger>
 *     <Button variant="primary-fill" size="medium">
 *       Lihat Dialog
 *     </Button>
 *   </AlertDialogTrigger>
 *   <AlertDialogContent>
 *     <AlertDialogTitle>Berjaya: Data disimpan</AlertDialogTitle>
 *
 *     <AlertDialogDescription>
 *       Perubahan anda telah disimpan.
 *     </AlertDialogDescription>
 *
 *     <AlertDialogAction>
 *       <AlertDialogClose>
 *         <Button variant="default-outline" size="medium">
 *           Batal
 *         </Button>
 *       </AlertDialogClose>
 *       <AlertDialogClose>
 *         <Button variant="primary-fill" size="medium">
 *           Teruskan
 *         </Button>
 *       </AlertDialogClose>
 *     </AlertDialogAction>
 *   </AlertDialogContent>
 * </AlertDialog>
 * ```
 */
const meta: Meta = {
  title: "@amerfathullah/myds-react/AlertDialog",
  component: AlertDialog,
  render: ({ dismissible, align, variant }) => {
    const [title, description] = text[variant as Variant];
    return (
      <AlertDialog variant={variant}>
        <AlertDialogTrigger>
          <Button variant="primary-fill" size="medium">
            Lihat Dialog
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent dismissible={dismissible}>
          <AlertDialogTitle>{title}</AlertDialogTitle>

          <AlertDialogDescription>{description}</AlertDialogDescription>
          <AlertDialogAction align={align}>
            <AlertDialogClose>
              <Button variant="default-outline" size="medium">
                {variant === "warning" ? "Kembali" : "Batal"}
              </Button>
            </AlertDialogClose>
            <AlertDialogClose>
              <Button
                variant={variant === "danger" ? "danger-fill" : "primary-fill"}
                size="medium"
              >
                {variant === "success" ? "Teruskan" : "Ya, teruskan"}
              </Button>
            </AlertDialogClose>
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    );
  },
  parameters: {
    layout: "centered",
  },
  args: {
    variant: "success",
    open: false,
    dismissible: true,
    align: "end",
    defaultOpen: false,
    onDismiss: () => {},
    action: "",
  },

  argTypes: {
    variant: {
      description:
        "The status icon and its colour; `default` draws none. Screen readers get neither, so the title or the description must say what kind of message it is.",
      control: "inline-radio",
      options: ["default", "success", "info", "warning", "danger"],
    },
    open: {
      description: "Controls the visibility of the dialog (controlled)",
      control: {
        type: "boolean",
      },
      table: {
        category: "AlertDialog",
      },
    },
    onOpenChange: {
      description:
        "Event listener for when the dialog is opened or closed (controlled)",
      action: "onOpenChange",
      control: undefined,
      table: {
        category: "AlertDialog",
      },
    },
    defaultOpen: {
      description: "Initial state of the dialog (uncontrolled)",
      control: {
        type: "boolean",
      },
      table: {
        category: "AlertDialog",
      },
    },
    dismissible: {
      description:
        "Whether a press outside the alert dialog closes it. Escape, the close button and every AlertDialogClose close it either way.",
      defaultValue: true,
      control: {
        type: "boolean",
      },
      table: {
        category: "AlertDialogContent",
      },
    },
    onDismiss: {
      description:
        "Called when the user closes the alert dialog with Escape, the close button, an AlertDialogClose or a press outside, before `onOpenChange(false)`. Not called when you change `open` yourself.",
      action: "onDismiss",
      control: undefined,
      table: {
        category: "AlertDialogContent",
      },
    },
    // action: {
    //   description:
    //     "The footer action space. Opposite to action buttons (children)",
    //   action: "action",
    //   // @ts-expect-error
    //   type: "ReactNode",
    //   table: {
    //     category: "AlertDialogAction",
    //   },
    // },
    align: {
      description: "The footer children should fill up the available width",
      control: "inline-radio",
      options: ["start", "full", "end"],
      table: {
        category: "AlertDialogAction",
      },
    },
  },
} satisfies Meta<
  ComponentProps<typeof AlertDialog> &
    ComponentProps<typeof AlertDialogAction> &
    ComponentProps<typeof DialogBody>
>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * This story represents the dialog component with default variant.
 */
export const SuccessLight: Story = createStory({});

export const SuccessDark: Story = createStory({ theme: "dark" }, "dark");

/**
 * This story represents the dialog component with warning variant.
 */
export const WarningLight: Story = createStory({ variant: "warning" });

export const WarningDark: Story = createStory(
  { variant: "warning", theme: "dark" },
  "dark",
);

/**
 * This story represents the dialog component with danger variant.
 */
export const DangerLight: Story = createStory({ variant: "danger" });

export const DangerDark: Story = createStory(
  { variant: "danger", theme: "dark" },
  "dark",
);
