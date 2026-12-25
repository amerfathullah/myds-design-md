---
"@amerfathullah/myds-react": patch
"@govtechmy/myds-docs": patch
"@govtechmy/myds-storybook": patch
---

AlertDialog's status icon is now hidden from screen readers (`aria-hidden="true"`), as Callout's and Toast's are. Before, it was an image with no name, and nothing told screen readers what kind of message the dialog held. Nothing looks different, and no prop changes.

**If you upgrade:**

- Make each alert dialog's title or description say what kind of message it is, in your site's language. The title can start with the Variant's name, such as "Ralat: Borang tidak dihantar", or its wording can say it. Before an action that can't be undone, ask in the title and say so in the description, such as "Padam draf ini?" with "Tindakan ini tidak boleh dibatalkan."
- Update tests that look for an image inside an alert dialog.

The docs (EN/MS) now explain this for AlertDialog and Toast. The AlertDialog and Toast examples, in the docs and in Storybook, have real titles and descriptions that follow it.
