/** Choreography for the silk-band reveal, in seconds after the guest taps. Pure TS so timing stays in one place and is tested. */
export const RIBBON = {
  /** The medallion settles as the band releases. */
  untie: [0, 0.95] as const,
  /** The flat band slides smoothly sideways, then fades. */
  slide: [0.6, 2.0] as const,
  /** The two card halves fold open. */
  unfold: [1.2, 2.6] as const,
  /** Inside content starts appearing. */
  content: 2.0,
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
