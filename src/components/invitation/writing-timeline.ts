/** Choreography of the handwritten reveal, in seconds. Pure data so order and length are testable. */
export const BEATS = {
  firstName: [0.4, 2.0],
  ampersand: [2.0, 2.45],
  secondName: [2.45, 3.4],
  wash: [3.3, 4.6],
  details: 3.8,
  extras: 4.4,
  done: 5.2,
} as const;

/** Time window for one glyph. Pen speed varies: long flourishes take longer, but the line ends on time. */
export function glyphWindow(span: readonly [number, number], weights: readonly number[], index: number) {
  const total = weights.reduce((a, b) => a + b, 0);
  const before = weights.slice(0, index).reduce((a, b) => a + b, 0);
  const len = span[1] - span[0];
  const start = span[0] + (before / total) * len;
  const end = span[0] + ((before + (weights[index] ?? 0)) / total) * len;
  return { start, duration: end - start };
}

/** Rough pen-travel weight of a glyph path: how much drawing it contains. */
export function pathWeight(d: string) {
  return Math.max(1, d.split(/[MLQCZ]/i).length);
}
