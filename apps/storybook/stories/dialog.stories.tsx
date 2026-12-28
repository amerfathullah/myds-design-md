import React, { useEffect, type ComponentProps } from "react";
import { Button } from "@amerfathullah/myds-react/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogBody,
  DialogTitle,
  DialogTrigger,
} from "@amerfathullah/myds-react/dialog";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { createStory } from "../utils";

/**
 * ### Overview
 * A window placed on top of the primary window or another dialog.
 *
 * ### Usage
 * ```tsx
 * import { Button } from "@amerfathullah/myds-react/button";
 * import {
 *   Dialog,
 *   DialogBody,
 *   DialogClose,
 *   DialogContent,
 *   DialogDescription,
 *   DialogFooter,
 *   DialogHeader,
 *   DialogTitle,
 *   DialogTrigger,
 * } from "@amerfathullah/myds-react/dialog";
 *
 * <Dialog>
 *   <DialogTrigger>
 *     <Button variant="danger-fill" size="medium">
 *       Padam data
 *     </Button>
 *   </DialogTrigger>
 *   <DialogBody>
 *     <DialogHeader>
 *       <DialogTitle>Adakah anda pasti?</DialogTitle>
 *     </DialogHeader>
 *
 *     <DialogContent>
 *       <DialogDescription>
 *         Tindakan ini tidak boleh dibatalkan. Ini akan menghapuskan data
 *         anda dari pelayar anda.
 *       </DialogDescription>
 *     </DialogContent>
 *
 *     <DialogFooter
 *       action={
 *         <DialogClose asChild>
 *           <Button variant="danger-ghost" size="small">
 *             Lapor kejadian
 *           </Button>
 *         </DialogClose>
 *       }
 *     >
 *       <DialogClose asChild>
 *         <Button variant="default-outline" size="medium">
 *           Batal
 *         </Button>
 *       </DialogClose>
 *       <DialogClose asChild>
 *         <Button variant="danger-fill" size="medium">
 *           Ya, teruskan
 *         </Button>
 *       </DialogClose>
 *     </DialogFooter>
 *   </DialogBody>
 * </Dialog>
 * ```
 */
// @ts-expect-error
const meta: Meta = {
  title: "@amerfathullah/myds-react/Dialog",
  component: Dialog,
  render: ({ dismissible, size, border, align, border_header }) => {
    return (
      <Dialog>
        <DialogTrigger>
          <Button variant="danger-fill" size="medium">
            Padam data
          </Button>
        </DialogTrigger>
        <DialogBody dismissible={dismissible} size={size}>
          <DialogHeader border={border_header}>
            <DialogTitle>Adakah anda pasti?</DialogTitle>
          </DialogHeader>

          <DialogContent>
            <DialogDescription>
              Tindakan ini tidak boleh dibatalkan. Ini akan menghapuskan data
              anda dari pelayar anda.
            </DialogDescription>
          </DialogContent>

          <DialogFooter
            border={border}
            align={align}
            action={
              <DialogClose asChild>
                <Button variant="danger-ghost" size="small">
                  Lapor kejadian
                </Button>
              </DialogClose>
            }
          >
            <DialogClose asChild>
              <Button variant="default-outline" size="medium">
                Batal
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="danger-fill" size="medium">
                Ya, teruskan
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogBody>
      </Dialog>
    );
  },
  parameters: {
    layout: "centered",
  },
  args: {
    open: false,
    dismissible: true,
    size: "default",
    border: false,
    border_header: true,
    align: "end",
    defaultOpen: false,
    onDismiss: () => {},
    action: "",
  },
  argTypes: {
    open: {
      description: "Controls the visibility of the dialog (controlled)",
      control: {
        type: "boolean",
      },
      table: {
        category: "Dialog",
      },
    },
    onOpenChange: {
      description:
        "Event listener for when the dialog is opened or closed (controlled)",
      action: "onOpenChange",
      control: undefined,
      table: {
        category: "Dialog",
      },
    },
    defaultOpen: {
      description: "Initial state of the dialog (uncontrolled)",
      control: {
        type: "boolean",
      },
      table: {
        category: "Dialog",
      },
    },
    dismissible: {
      description:
        "Whether a press outside the dialog closes it. Escape, the close button and every DialogClose close it either way.",
      defaultValue: true,
      control: {
        type: "boolean",
      },
      table: {
        category: "DialogBody",
      },
    },
    size: {
      description:
        "How wide the dialog can get: 512px, or 800px with `large`, for a form.",
      options: ["default", "large"],
      control: { type: "inline-radio" },
      table: {
        category: "DialogBody",
      },
    },
    onDismiss: {
      description:
        "Called when the user closes the dialog with Escape, the close button, a DialogClose or a press outside, before `onOpenChange(false)`. Not called when you change `open` yourself.",
      action: "onDismiss",
      control: undefined,
      table: {
        category: "DialogBody",
      },
    },
    border_header: {
      name: "border",
      description: "The header should have a bottom border",
      defaultValue: false,
      control: {
        type: "boolean",
      },
      table: {
        category: "DialogHeader",
      },
    },
    border: {
      description: "The footer should have a top border",
      defaultValue: false,
      control: {
        type: "boolean",
      },
      table: {
        category: "DialogFooter",
      },
    },

    action: {
      description:
        "The footer action space. Opposite to action buttons (children)",
      action: "action",
      // @ts-expect-error
      type: "ReactNode",
      table: {
        category: "DialogFooter",
      },
    },
    align: {
      description: "The footer children should fill up the available width",
      control: "inline-radio",
      options: ["start", "full", "end"],
      table: {
        category: "DialogFooter",
      },
    },
  },
} satisfies Meta<
  ComponentProps<typeof Dialog> &
    ComponentProps<typeof DialogBody> &
    ComponentProps<typeof DialogFooter> & {
      border_header: ComponentProps<typeof DialogHeader>["border"];
    }
>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * This story represents the dialog component with default variant.
 */
export const DefaultLight: Story = createStory({
  dismissible: true,
});

export const DefaultDark: Story = createStory(
  {
    dismissible: true,
    theme: "dark",
  },
  "dark",
);
