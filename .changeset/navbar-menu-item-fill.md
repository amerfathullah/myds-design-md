---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

The Navbar's hover and open fills can now be seen in the dark theme's mobile menu. A hovered menu item, a hovered dropdown item and an open `NavbarMenuDropdown` trigger filled with `bg-washed`, which in dark is `gray-850`, the same colour as the mobile menu's `bg-dialog` panel. So below `xl:` (1280px), on phones, tablets and narrow windows, the fills never showed.

- **They now fill with `bg-washed-active`,** the token a highlighted Dropdown or Select item takes on the same `bg-dialog` panel. In dark that's `gray-800`: 1.13:1 against the mobile menu's panel, where it was 1.00:1, and 1.19:1 against the header in the desktop menu, where it was 1.05:1.
- **Light doesn't change,** because `bg-washed-active` equals `bg-washed` (`gray-100`) there.
- **Only the fill changes.** The text colour, the focus ring, the trigger's chevron and forced colours are as they were.

`full.css` in `@amerfathullah/myds-style` now carries `hover:bg-bg-washed-active` and `data-[state=open]:bg-bg-washed-active`, and no longer carries `hover:bg-bg-washed` or `data-[state=open]:bg-bg-washed`, which only the Navbar used.
