---
"@amerfathullah/myds-react": minor
"@amerfathullah/myds-style": patch
"@govtechmy/myds-docs": patch
---

A long `Dialog` now keeps its header, footer and close button in view while its content scrolls between them, as the design guideline says (#569). They used to scroll away.

- **Short screens:** when they'd leave the content less than 100px, as at 400% zoom, the footer scrolls with the content. If that isn't enough, the header and the close button do too.
- **Line:** a header or footer without `border` shows a line while content passes under it.
- **Keyboard:** Tab and Shift+Tab never leave the focused control behind the header or footer.
- **Focus at open:** when the first control is behind the footer, focus goes to the dialog itself. When it's in the footer, which is now in view, it takes focus.

`full.css` in `@amerfathullah/myds-style` carries the new classes.

A dialog that fits, and every `AlertDialog`, look and work as before. Check these in your own long dialogs:

- **A header or footer inside a wrapper**, such as a `<form>` around the whole dialog, still scrolls with the content. To keep them in view, put them straight inside `DialogBody`, put the form inside `DialogContent`, and give the submit button `form="<the form's id>"`.
- **One that should scroll with the content** needs `className="static"`. The close button goes with the header.
- **A see-through background, or an image, on `DialogBody`** shows the content through the header and footer. Give them a solid background of their own.
