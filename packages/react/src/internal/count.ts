/**
 * A number of things to draw, out of a number a caller handed over.
 *
 * A count is often the end of a division, so it arrives as `2.5`, as `Infinity`
 * or as `NaN`, and `Array.from` throws on the second and draws nothing for the
 * third. A fraction is rounded down and anything that is not a number of things
 * is `least`.
 */
export function wholeCount(count: number, least = 1): number {
  return Number.isFinite(count) ? Math.max(least, Math.floor(count)) : least;
}
