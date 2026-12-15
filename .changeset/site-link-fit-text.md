---
"@amerfathullah/myds-react": patch
---

A footer link in a `SiteLinkGroup` is now only as wide as its text, up to its column. Before, each link stretched to fill its column, so its keyboard focus ring outlined the whole column, blank space included, and hovering or clicking anywhere in that space beside a short link like "About us" followed it (#309). Now the focus ring, the hand cursor, the hover colour and the click area stop at the end of the text, with and without `asChild`.

A title longer than its column still fills the column and is cut to one line with an ellipsis. Links keep their positions, and a footer looks the same at rest.

To have a link fill its column again, pass `className="w-full"` to its `SiteLink`.
