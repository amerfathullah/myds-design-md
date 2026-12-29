# The WYSIWYG editor is built on ProseMirror, and its value is HTML

The guideline's WYSIWYG editor needs headings, nested lists, links, undo, clean pasting and input methods for other scripts. Browsers' own `contenteditable` editing differs too much between them to rely on. The editor uses ProseMirror directly, as ordinary dependencies of `@amerfathullah/myds-react`, and an app only loads it on pages that import `@amerfathullah/myds-react/wysiwyg-editor`.

Its value is an HTML string, so a site can store it, show it in an element with the preset's `rich-text` class, and leave the component library later. The editor keeps only the elements its toolbar can make, and drops everything else it is given or pasted, scripts included.

## Considered Options

- **Tiptap**: rejected. It wraps ProseMirror, so it adds its own packages and React layer on top of the same engine, for extensions the guideline doesn't ask for.
- **Lexical** or **Slate**: rejected. Each has its own document format, so HTML in and out is extra code, and neither is smaller for this toolbar.
- **`contenteditable` with `document.execCommand`**: rejected. It's deprecated, and each browser makes different HTML.
- **An optional peer dependency**: rejected. An app would have to install seven packages at matching versions by hand to use one component.

## Consequences

- Installing `@amerfathullah/myds-react` also installs seven `prosemirror-*` packages, all under the MIT licence. They aren't bundled, so an app that has its own ProseMirror shares it when the versions match.
- The HTML is clean when it leaves the editor, but anyone can send a form without it. The docs tell authors to clean it on their server too.
- Tables, images and colours need a change to the schema. The guideline has none in its toolbar.
