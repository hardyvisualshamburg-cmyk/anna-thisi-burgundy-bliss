/** Choreography for the silk-ribbon reveal, in seconds after the guest taps. Pure TS so timing stays in one place and is tested. */
export const RIBBON = {
  /** Bow loops pull through the knot. */
  untie: [0, 0.9] as const,
  /** Bands slide off the card edges. */
  slide: [0.55, 1.4] as const,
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
