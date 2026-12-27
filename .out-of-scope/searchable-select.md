# Searchable select

The component library doesn't ship a select with a search field that filters its options, or one that shows the selected options as removable tags in that field. `Select` doesn't support a search field or a Clear button inside its list either.

The **design guideline** does show these, in the "Menu list type", "Menu list state" and "Dropdown menu" images on its Select page. DESIGN.md records that as a **Gap**, and notes on that page say what the library does instead.

## Why this is out of scope

`Select` is built on Radix Select, which is a list of options and nothing else. Focus stays on the options, Tab does nothing, and each letter typed jumps to a matching option. A field in the list loses focus as soon as someone types in it, and a button there works only with a pointer. Both would also sit inside `role="listbox"`, which allows only options and groups of options. No prop can change that, and working against Radix's focus and typing rules would still leave the controls inside the listbox.

So a searchable select is a separate component: a text field that controls a list of options (the combobox pattern), with its own props, multi-select behaviour, form value and screen-reader announcements. The library already has one text field that controls a list, `SearchBar`, and [ADR-0015](../docs/adr/0015-search-bar-relies-on-cmdk-internals-and-pins-cmdk.md) shows what keeping it accessible costs: it works around four of cmdk's behaviours and pins cmdk exactly. `SearchBar` isn't a substitute, because it finds something rather than holding a selection.

No service has asked for a searchable select. Until one does, two things cover part of the need:

- **Typing while a `Select`'s list is open** moves to the option that starts with what was typed.
- **A Clear button beside the trigger** clears a multi-select in one step, and the keyboard reaches it. The "Clear Button" section of the develop docs' Select page has the code.

A very long list, such as every government agency, still has no good control.

## What would change this

A concrete government service with a list too long for `Select`, **and** a design for the component: its states, mobile layout, keyboard and screen-reader behaviour. With both in hand, this file should be deleted and the request triaged as new work.

## Prior requests

- #547: "Select: the design guideline shows a search field and a Clear button inside the list, but no control there works by keyboard; decide whether to support them"
