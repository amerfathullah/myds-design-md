---
"@amerfathullah/myds-react": patch
---

Update the Radix packages and TanStack Table. Radix's Popover 1.5 brings these changes to `Popover`:

- Closing a popover that was reopened while it was still animating out returns focus to its trigger.
- Tab treats a group of native radio buttons as one stop, so focus can't leave a popover from the middle of one.
- `PopoverContent` takes Radix's new `loopFocus`. With `loopFocus={false}`, Tab leaves a popover that isn't modal, as if it came straight after its trigger. By default Tab still wraps around inside it.
