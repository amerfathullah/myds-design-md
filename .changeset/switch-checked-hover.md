---
"@amerfathullah/myds-react": patch
---

A checked Switch (`Toggle`) now darkens while hovered, as the design guideline draws it and as a checked Checkbox does: its track goes from `primary-600` to `primary-700`, in both themes. It didn't change before. A disabled Switch still doesn't change. If you recolour the checked track through `ToggleThumb`'s `className`, set its hover colour too, with `data-[state=checked]:hover:`, and with `peer-disabled:data-[state=checked]:hover:` if you recolour it disabled.
