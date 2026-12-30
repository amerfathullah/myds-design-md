"use client";

import { AutoToast } from "@amerfathullah/myds-react/toast";
import type { Dictionary } from "@/dictionaries";

/**
 * Shows the messages that `toast` from MYDS's `useToast` sends, on any page.
 * Keep the one in the page frame, or each message shows twice.
 */
export function SiteToasts({ text }: { text: Dictionary["toasts"] }) {
  return (
    <AutoToast
      viewportLabel={text.region}
      announceLabel={text.message}
      closeLabel={text.close}
    />
  );
}
