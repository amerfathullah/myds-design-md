# A Select menu with a search field or a Clear button is a Combobox, not a Select

The guideline's Select menus hold controls: a search field at the top or bottom, the picked options as removable tags in it, and a Clear button. The library's Select is built on Radix Select, whose open list takes every key and lets Tab reach nothing in it, so a control there can't be used from a keyboard. The library now has a second component, Combobox, which has them. It opens as a dialog with the focus in its search field, and the arrow keys move the highlight from there. It shares Select's trigger and item styles, so the two look the same.

## Considered Options

- **Rebuild Select without Radix Select**, and add the controls to it: rejected. Select's own keys, its typing to find an option and its native form value would all have to be written again, and each could change under apps that use it.
- **Allow fields in SelectHeader and SelectFooter**: rejected. They would look right and work with a mouse only.
- **Give Select a `searchable` prop that renders the other component**: rejected. Select is written as parts (`SelectTrigger`, `SelectContent`, `SelectItem`), and a search needs the options as data to filter them.

## Consequences

- Combobox takes its options as an array, not as children. An option can have a description, a group and a disabled state, but not markup of its own.
- Authors choose between two components. The docs say when: Select for a list short enough to read through, Combobox for a longer one, or a `multiple` one that people need to clear.
- The shared styles are internal, so changing one changes both.
