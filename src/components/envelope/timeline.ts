export const OPEN_DURATION = 4.4;
export function smooth(a: number, b: number, t: number) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
}
export function envelopePose(t: number) {
  const press = Math.sin(Math.PI * smooth(0, 0.65, t));
  const unfold = smooth(0.6, 2.05, t);
  const lift = smooth(1.65, 3.15, t);
  const fill = smooth(3.1, OPEN_DURATION, t);
  const settle = t > 2.05 ? Math.sin((t - 2.05) * 9) * Math.exp(-(t - 2.05) * 5) * 0.045 : 0;
  return {
    press, unfold, lift, fill,
    flap: unfold * Math.PI + settle,
    curl: Math.sin(unfold * Math.PI) * 0.65,
    envelopeY: -press * 0.07 - smooth(2.8, 4.25, t) * 5,
    cardY: lift * 1.9 * (1 - fill),
    cardScale: 1 + fill * 3.4,
    sealRelease: smooth(0.5, 1.35, t),
    complete: t >= OPEN_DURATION,
  };
}