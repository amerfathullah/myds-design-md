"use client";

import { Button } from "@amerfathullah/myds-react/button";
import { ComponentProps, FunctionComponent } from "react";
export * from "@amerfathullah/myds-react/button";
export * from "@amerfathullah/myds-react/link";
export * from "@amerfathullah/myds-react/skiplink";

interface PreviewButtonProps extends ComponentProps<typeof Button> {
  pantun: string;
}

export const PreviewButton: FunctionComponent<PreviewButtonProps> = (props) => {
  return <Button {...props} onClick={() => alert(props.pantun)} />;
};
