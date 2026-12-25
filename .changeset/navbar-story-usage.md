---
"@govtechmy/myds-storybook": patch
---

The Navbar story's Usage block in Storybook shows code you can copy as it is: the same Navbar as the Navbar develop page's first Code tab, inside a `ThemeProvider`, with every part it uses imported. The search button is named "Search" and the language select "Language", and the theme toggle is `<ThemeSwitch as="toggle" />`, which names itself. Before, the block didn't parse, because it closed `NavbarMenuDropdown` as `NavItemsDropdown`, which the library doesn't have. It also gave `NavbarAction` props it doesn't have, left out `NavbarLogo`'s required `alt`, used state and handlers it never declared, and left the search button, theme toggle and language select without an accessible name.
