---
"@amerfathullah/myds-react": patch
---

Update the Radix packages and TanStack Table. Radix brings these changes:

- **Select and Dropdown:** a touch outside an open list or menu closes it only once the tap is complete. A touch that the browser cancels, as when it becomes a scroll, leaves it open.
- **Select:** a mouse press outside an open list closes it when the button is released, not when it goes down. If your tests send only a `pointerdown`, send a `pointerup` too.
- **Popover:**
  - Closing a popover that was reopened while it was still animating out returns focus to its trigger.
  - Tab treats a group of native radio buttons as one stop, so focus can't leave a popover from the middle of one.
  - `PopoverContent` takes Radix's new `loopFocus`. With `loopFocus={false}`, Tab leaves a popover that isn't modal, as if it came straight after its trigger. By default Tab still wraps around inside it.
