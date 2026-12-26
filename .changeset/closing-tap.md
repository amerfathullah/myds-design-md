---
"@amerfathullah/myds-react": patch
---

On touch, a tap that closes a Select or a Dropdown now does nothing else, as a mouse click already did. Before, the same tap also reached the page: it followed a link, pressed a button or ticked a checkbox under the finger, even one in the Dialog the Select sat in, and focus left the trigger.

- **Focus returns to the trigger** after a tap outside, without the focus ring.
- **Tapping an open Select's own trigger closes it.** Before, the list closed and opened again.
- **The next tap works as usual,** and so does a tap on a control you keep usable while the list is open, with `pointer-events: auto`.
- **A non-modal Dropdown (`modal={false}`) doesn't change:** a tap outside it still reaches the page.
