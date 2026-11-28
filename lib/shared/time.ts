/**
 * Compares two ISO-8601 time strings of the same form. Plain comparison gives the same order as time and is much
 * faster than `localeCompare` on a long list.
 */
export const compareIso = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
