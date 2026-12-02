/** Choreography for the silk-ribbon reveal, in seconds after the guest taps. Pure TS so timing stays in one place and is tested. */
export const RIBBON = {
  /** Whole untie, from first tug to knot gone. */
  untie: [0, 0.95] as const,
  /** One tail is tugged. */
  pull: [0, 0.4] as const,
  /** First loop slips through the knot, then the second. */
  loopA: [0.2, 0.7] as const,
  loopB: [0.42, 0.95] as const,
  /** Freed strands fall away loosely, under gravity, out of frame. */
  slide: [0.6, 2.0] as const,
  /** The two card halves fold open. */
  unfold: [1.2, 2.6] as const,
  /** Inside content starts appearing. */
  content: 2.5,
  /** Everything has settled. */
  done: 4.2,
};

export type RibbonPhase = "closed" | "untie" | "unfold" | "open";

/** Which phase the reveal is in at time t (seconds after tap); t < 0 means not yet tapped. */
export function phaseAt(t: number): RibbonPhase {
  if (t < 0) return "closed";
  if (t < RIBBON.unfold[0]) return "untie";
  if (t < RIBBON.unfold[1]) return "unfold";
  return "open";
}

export const span = (s: readonly [number, number]) => ({ delay: s[0], duration: s[1] - s[0] });
