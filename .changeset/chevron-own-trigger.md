---
"@amerfathullah/myds-react": patch
"@amerfathullah/myds-style": patch
---

The chevrons of AccordionTrigger, MastheadTrigger and NavbarMenuDropdown now turn only while their own trigger is open (#431). They turned with any open ancestor that has the class `group`, so a closed trigger showed the "open" chevron: every closed item of an Accordion inside another's open item, and all three components inside an element of your own with `class="group"` and `data-state="open"`.

An open trigger's chevron, and the time each takes to turn, are as they were. The triggers and AccordionItem keep their `group` class, so your own `group-*` classes inside them still work.

`full.css` in `@amerfathullah/myds-style` gains `[[data-state=open]>&]:rotate-180` and loses `group-data-[state=open]:rotate-180` and `group-data-[state=closed]:rotate-0`, which only these chevrons used.
