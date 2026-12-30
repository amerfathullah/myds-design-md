"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@amerfathullah/myds-react/alert-dialog";
import { Button } from "@amerfathullah/myds-react/button";
import { useToast } from "@amerfathullah/myds-react/hooks";
import type { Dictionary } from "@/dictionaries";
import { withdrawApplication } from "@/withdraw-application";

type WithdrawButtonProps = {
  reference: string;
  text: Dictionary["application"]["withdraw"];
};

/** Withdraws an application, once someone says that they're sure. */
export function WithdrawButton({ reference, text }: WithdrawButtonProps) {
  const { toast } = useToast();

  async function withdraw() {
    try {
      await withdrawApplication(reference);
      toast({ variant: "success", ...text.done });
    } catch {
      toast({ variant: "error", ...text.failed });
    }
  }

  return (
    <AlertDialog variant="danger">
      <AlertDialogTrigger>
        <Button variant="danger-outline" size="medium">
          {text.action}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent hideClose>
        <AlertDialogTitle>{text.title}</AlertDialogTitle>
        <AlertDialogDescription>
          {text.description.replace("{reference}", reference)}
        </AlertDialogDescription>
        <AlertDialogAction>
          {/* First, so that it has focus: Enter by mistake changes nothing */}
          <AlertDialogClose>
            <Button variant="default-outline" size="medium">
              {text.cancel}
            </Button>
          </AlertDialogClose>
          <AlertDialogClose>
            <Button variant="danger-fill" size="medium" onClick={withdraw}>
              {text.confirm}
            </Button>
          </AlertDialogClose>
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
}
