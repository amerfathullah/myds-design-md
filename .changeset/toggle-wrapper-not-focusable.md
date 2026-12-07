---
"@amerfathullah/myds-react": patch
---

Toggle's wrapper `<div>` can no longer take focus. Its `tabIndex={-1}` kept it out of the Tab order, but a mouse press still focused it whenever it landed on something that can't take focus itself. So a click on a disabled switch's track, whether `disabled` or a `<fieldset disabled>` disabled it, or on the blank part of a Toggle's row, focused the wrapper and toggled nothing. Under forced colours the wrapper then drew a 2px outline around the disabled track or the whole row until focus moved. Without forced colours the browser's own ring appeared there at the next key press, even Shift. While the mouse button was held on an enabled track, the wrapper had focus too, and outlined under forced colours, until the release moved focus to the checkbox.

Those clicks now focus nothing in the Toggle and draw no outline or ring, in light and dark, with or without forced colours. The switch's native checkbox stays its one focusable element and its one Tab stop, and a completed click on an enabled switch's track or Label still toggles it once and focuses it. The wrapper's classes, its `className` merge and its layout are unchanged.
