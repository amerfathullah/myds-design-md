---
"@amerfathullah/myds-react": patch
---

Two fixes for screen readers. Nothing looks different:

- **A toast's announcement has a space between its title and its description.** Before, the two ran together, as in "Notification DisimpanPerubahan anda disimpan.". This covers AutoToast and any toast you compose with ToastDescription.
- **The cross inside a named close or clear button is hidden (`aria-hidden="true"`)** in Toast, CookieBanner, Dialog, AlertDialog and SearchBarClearButton, as Callout and Pill already do. Before, each was an image with no name. The buttons keep their names, and a `CrossIcon` you render yourself doesn't change.

**If you upgrade:**

- Update tests that expect a toast's title and description with nothing between them. Its text now has a space there.
- Update tests that look for an image inside one of these buttons.
