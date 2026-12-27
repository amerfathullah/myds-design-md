/**
 * The least room, in pixels, that what sticks in a scroll box leaves the rest:
 * a data table's pinned columns (ADR-0022), and a dialog's header and footer
 * (ADR-0025). With less, it lets go. Internal: the public `utils` entry
 * doesn't re-export it.
 */
export const leastRoom = 100;
