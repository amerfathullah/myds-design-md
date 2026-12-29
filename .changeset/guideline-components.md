---
"@amerfathullah/myds-react": minor
"@amerfathullah/myds-style": minor
---

Add the components that the design guideline has and the library lacked. Upgrade both packages together, as the new components use the preset's new classes.

- **`Backlink`**: a link to the page before this one, or the one above it.
- **`CharacterCount`**: a text area that tells people how many characters they have left.
- **`Details`**: one short explanation that people open.
- **`FileUpload`** and **`FilePreview`**: lets people choose files, checks their types and sizes, and lists them.
- **`InsetText`** and **`BlockQuote`**: text set apart from what's around it, and a quote.
- **`Panel`**: a filled box for the one thing a page is there to say, such as that an application was received.
- **`PasswordInput`**: a field for a password, with a button that shows it.
- **`TaskList`**: the tasks people have to complete, each with its status.
- **`WysiwygEditor`**: a field for text with headings, lists and links. Its value is HTML.

Each has its own entry, such as `@amerfathullah/myds-react/backlink`, and a page in the docs. The editor uses ProseMirror, so installing the package also installs seven `prosemirror-*` packages. An app only loads them where it imports `@amerfathullah/myds-react/wysiwyg-editor`.
