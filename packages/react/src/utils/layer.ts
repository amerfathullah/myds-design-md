import { useContext } from "react";

import { sharedContext } from "./registry";

/** Whether what renders is inside a DialogBody. DialogBody sets it. */
export const InDialogContext = sharedContext("InDialogContext", false);

/**
 * The `z-*` class of a layer that opens over the page: a Select's list, a
 * Dropdown's menu, a Popover or a Tooltip (ADR-0021). Inside a dialog it's
 * the dialog's own level. Each opens after the dialog it's in, so its portal
 * comes later in `<body>`, and it paints over that dialog (#573). A dialog
 * opened from the layer comes later still, and covers it. Internal: the
 * public `utils` entry doesn't re-export it.
 */
export const useLayerClass = () =>
  useContext(InDialogContext) ? "z-[1000]" : "z-50";
