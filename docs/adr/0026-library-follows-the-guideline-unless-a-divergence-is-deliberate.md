# The library follows the guideline unless a Divergence is deliberate

DESIGN.md prints what the component library renders and lists the guideline's value under Known Gaps. That says which value to print, not which side should move, so 27 Divergences sat side by side with nothing to tell a decision from a leftover. Now a Divergence closes by changing the library to match the design guideline, unless we decide to keep it. One we keep is a **deliberate divergence**, and its Known Gaps entry is marked as such and says why. Some close the other way, by correcting the guideline, where the library's behaviour is the better one or removing it would break apps.

## Considered Options

- **The guideline always wins**: rejected. It would undo the borders, rings and lines that bring controls to 3:1 (#269, #270, #503, #520, #580, #582), cut a toast's 5 seconds to 3, and remove sizes that apps use.
- **The library always wins**, and the guideline is rewritten to match: rejected. The guideline's values are the design, and most of the differences that aren't deliberate have no recorded reason.
- **Decide each one as it comes up, with no default**: rejected. That's how the unexplained ones built up.

## Consequences

- A new Divergence needs a reason in its Known Gaps entry, or it's work to be done.
- Closing one can change how an existing app looks. Those changes ship as patch entries in the changelog, as in 2.1.0.
- Many guideline values exist only in images, which need a designer to redraw. A deliberate divergence stays listed until its images are redrawn.
- The guideline sometimes contradicts itself. Then its most specific token wins, and the other page is corrected: a toast slides with the motion page's `easeoutback.medium`, not the toast page's 200ms.
