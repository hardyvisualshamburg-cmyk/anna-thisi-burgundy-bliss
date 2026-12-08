import { motion } from "motion/react";
import { RIBBON, span } from "./ribbon-timeline";

const SILK = [0.45, 0, 0.2, 1] as const;
const FOLD = [0.6, 0.05, 0.25, 1] as const;
const knot = { transformBox: "fill-box", transformOrigin: "center" } as const;

/** Folded linen card tied with a navy silk ribbon. Tapping unties the bow, slides the ribbon off and folds the card open toward the viewer. */
export function RibbonCard({ opening, open, onOpen, onDone }: { opening: boolean; open: boolean; onOpen: () => void; onDone: () => void }) {
  const revealed = opening || open;
  const slide = span(RIBBON.slide), unfold = span(RIBBON.unfold), untie = span(RIBBON.untie);
  // Once untied, each strand goes slack: it sags into a soft wave, sways gently and settles downward while fading, like light silk, never a hard drop.
  const strand = (left: boolean) => {
    const dir = left ? -1 : 1;
    const straight = left ? "M2.2 70 C 18 70, 34 70, 50 70" : "M97.8 70 C 82 70, 66 70, 50 70";
    const slack = left ? "M-6 78 C 10 64, 30 92, 48 74" : "M106 80 C 90 66, 70 94, 52 75";
    const tailD = left
      ? "M 47.6 71.2 C 43.2 76.8, 37.6 86.8, 35.0 99.6 L 40.4 96.6 C 42.8 86.2, 46.8 77.8, 50.6 72.0 Z"
      : "M 52.4 71.2 C 56.6 76.4, 61.8 85.8, 64.0 97.8 L 58.7 95.0 C 56.5 85.2, 52.8 77.5, 49.4 72.0 Z";
    return (
      <motion.g key={dir} style={{ transformBox: "view-box", transformOrigin: left ? "25% 50%" : "75% 50%" }} initial={false}
        animate={revealed ? { y: [0, -3, 30, 52], x: [0, dir * 2, -dir * 3, dir * 6], rotate: [0, 0, dir * 4, dir * -6], opacity: [1, 1, 0.6, 0] } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
        transition={revealed ? { ...slide, times: [0, 0.15, 0.6, 1], ease: [0.25, 0.1, 0.25, 1], opacity: { ...slide, times: [0, 0.15, 0.6, 1], ease: "easeInOut" } } : { duration: 0 }}>
        <motion.path d={straight} stroke="url(#silk)" strokeWidth={5.5} fill="none" strokeLinecap="butt" initial={false}
          animate={{ d: revealed ? slack : straight }} transition={{ ...slide, duration: slide.duration * 0.6, ease: SILK }} />
        <motion.path d={tailD} fill="url(#silk-tail)" strokeLinejoin="round"
          style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }} initial={false}
          animate={revealed ? { rotate: [0, dir * -8, dir * 14], y: [0, 2, 4] } : { rotate: 0, y: 0 }}
          transition={revealed ? { delay: RIBBON.pull[0], duration: RIBBON.slide[1], ease: SILK } : { duration: 0 }} />
      </motion.g>
    );
  };
  const loop = (d: string, fillD: string, sheenD: string, s: readonly [number, number], isLeft: boolean) => (
    <g>
      <motion.path d={fillD} fill="url(#silk-inner)"
        style={{ transformBox: "fill-box", transformOrigin: isLeft ? "100% 55%" : "0% 55%" }} initial={false}
        animate={{ scaleX: revealed ? 0.08 : 1, scaleY: revealed ? 0.35 : 1, opacity: revealed ? 0 : 0.94 }}
        transition={{ ...span(s), ease: SILK }} />
      <motion.path d={d} stroke="url(#silk-loop)" strokeWidth={5.2} fill="none" strokeLinecap="round" strokeLinejoin="round" initial={false}
        animate={{ pathLength: revealed ? 0 : 1, opacity: revealed ? 0 : 1 }}
        transition={{ pathLength: { ...span(s), ease: SILK }, opacity: { delay: s[1] - 0.12, duration: 0.15 } }} />
      <motion.path d={sheenD} stroke="rgb(255 255 255 / 0.14)" strokeWidth={0.75} fill="none" strokeLinecap="round" initial={false}
        animate={{ pathLength: revealed ? 0 : 1, opacity: revealed ? 0 : 1 }}
        transition={{ pathLength: { ...span(s), ease: SILK }, opacity: { delay: s[1] - 0.12, duration: 0.15 } }} />
    </g>
  );
  // Each half is a two-sided leaf: front with the print, linen back. Top hinges at its top edge, bottom at its bottom edge, and both swing toward the viewer to ~105° while fading, so on phones they never fill the screen; the deckle filter is dropped while opening because SVG filters flatten 3D and are slow on phones.
  const half = (top: boolean) => (
    <motion.div
      className="absolute inset-x-0 h-1/2 [transform-style:preserve-3d]"
      style={{ top: top ? 0 : "50%", transformOrigin: top ? "50% 0%" : "50% 100%" }}
      initial={false}
      animate={revealed ? { rotateX: top ? 105 : -105, opacity: [1, 1, 0] } : { rotateX: 0, opacity: 1 }}
      transition={{ ...unfold, delay: unfold.delay + (top ? 0 : 0.2), ease: FOLD, opacity: { ...unfold, delay: unfold.delay + (top ? 0 : 0.2), times: [0, 0.4, 1], ease: "easeOut" } }}
    >
      <div className="absolute inset-0 overflow-hidden bg-card [backface-visibility:hidden]" style={{ filter: revealed ? "none" : "url(#deckle)" }}>
        <div className="absolute inset-0 opacity-30 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        {top ? (
          <div className="absolute inset-x-0 top-[50%] -translate-y-1/2 text-center text-ink">
            <p className="font-serif text-5xl font-normal leading-none tracking-[0.16em]">A <span className="-ml-[0.1em] mr-[0.03em] font-serif text-[0.84em] font-light italic tracking-normal text-ink/80">&amp;</span> M</p>
          </div>
        ) : (
          <div className="absolute inset-x-0 top-[78%] mx-auto grid w-full -translate-y-1/2 grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 font-sans text-[10.5px] uppercase tracking-[0.3em] tabular-nums text-ink/60">
            <p className="text-right whitespace-nowrap">25 · 06 · 2027</p>
            <p>·</p>
            <p className="text-left whitespace-nowrap">NANDLSTADT</p>
          </div>
        )}
        <div className={`absolute inset-x-[10px] border-x border-taupe/50 shadow-[1px_0_0_rgb(255_255_255/0.7)] ${top ? "top-[10px] bottom-0 border-t" : "top-0 bottom-[10px] border-b"}`} />
        <div className={`absolute inset-x-0 h-6 ${top ? "bottom-0 bg-linear-to-t" : "top-0 bg-linear-to-b"} from-[rgb(20_30_45/0.07)] to-transparent`} />
        <motion.div className="absolute inset-0 bg-[rgb(20_30_45)]" initial={false}
          animate={{ opacity: revealed ? 0.22 : 0 }} transition={{ ...unfold, delay: unfold.delay + (top ? 0 : 0.2), ease: FOLD }} />
      </div>
      <div className="absolute inset-0 bg-[#ece6dc] [backface-visibility:hidden] [transform:rotateX(180deg)]">
        <div className="absolute inset-0 opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      </div>
    </motion.div>
  );

  return (
    <motion.div
      data-layer="cover"
      aria-hidden={open}
      className="fixed inset-0 z-20 h-[100dvh] min-h-[100dvh] overflow-hidden bg-background will-change-transform"
      initial={false}
      animate={{ opacity: revealed ? 0 : 1, y: revealed ? -12 : 0, scale: revealed ? 1.01 : 1 }}
      transition={open ? { duration: 0 } : { delay: revealed ? RIBBON.unfold[1] - 0.45 : 0, duration: 0.5 }}
      onAnimationComplete={() => { if (opening) onDone(); }}
      style={{ pointerEvents: open ? "none" : "auto" }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_55%,rgb(120_105_85/0.18))]" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 [perspective:1600px]">
        <motion.div className="relative aspect-[5/7] w-[min(86vw,20rem)] [transform-style:preserve-3d]"
          initial={{ opacity: 0, y: 14, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}>
          <motion.div aria-hidden className="absolute -inset-x-2 -bottom-4 top-6 rounded-[50%] bg-[rgb(20_30_45/0.28)] blur-xl" initial={false}
            animate={{ opacity: revealed ? 0 : 1 }} transition={{ ...unfold }} />
          <svg aria-hidden className="absolute h-0 w-0">
            <filter id="deckle" x="-2%" y="-2%" width="104%" height="104%">
              <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="3" />
              <feDisplacementMap in="SourceGraphic" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>
          {half(true)}
          {half(false)}
          <svg viewBox="0 0 100 140" className="pointer-events-none absolute -inset-x-[3%] inset-y-0 h-full w-[106%] overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="silk" gradientUnits="userSpaceOnUse" x1="20" y1="40" x2="80" y2="100">
                <stop offset="0" stopColor="#22364a" />
                <stop offset="0.5" stopColor="#30485f" />
                <stop offset="1" stopColor="#1c2d3e" />
              </linearGradient>
              <linearGradient id="silk-tail" gradientUnits="userSpaceOnUse" x1="50" y1="71" x2="50" y2="100">
                <stop offset="0" stopColor="#152334" />
                <stop offset="0.24" stopColor="#2c445c" />
                <stop offset="1" stopColor="#1e3145" />
              </linearGradient>
              <linearGradient id="silk-inner">
                <stop offset="0" stopColor="#142232" />
                <stop offset="1" stopColor="#1f3347" />
              </linearGradient>
              <linearGradient id="silk-loop" gradientUnits="userSpaceOnUse" x1="25" y1="58" x2="75" y2="76">
                <stop offset="0" stopColor="#1f3246" />
                <stop offset="0.5" stopColor="#354f69" />
                <stop offset="1" stopColor="#203347" />
              </linearGradient>
              <linearGradient id="knot-wrap" x1="0" y1="0" x2="0.2" y2="1">
                <stop offset="0" stopColor="#23384d" />
                <stop offset="0.5" stopColor="#37526c" />
                <stop offset="1" stopColor="#1a2b3c" />
              </linearGradient>
              <filter id="ribbon-shadow" x="-10%" y="-10%" width="120%" height="140%">
                <feGaussianBlur stdDeviation="0.9" />
              </filter>
            </defs>
            <g>
            <motion.g filter="url(#ribbon-shadow)" initial={false} animate={{ opacity: revealed ? 0 : 0.24 }} transition={{ duration: 0.35 }}>
              <g transform="translate(0 1.5)">
                <rect x={2.2} y={67.25} width={95.6} height={5.5} fill="#22364a" />
                <path d="M 50 70 C 41.5 59.5, 25.5 59.8, 25.8 68.8 C 26.1 76.0, 41.0 74.2, 50 70 M 50 70 C 58.5 59.5, 74.5 59.8, 74.2 68.8 C 73.9 76.0, 59.0 74.2, 50 70" stroke="#22364a" strokeWidth={5.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 47.6 71.2 C 43.2 76.8, 37.6 86.8, 35.0 99.6 L 40.4 96.6 C 42.8 86.2, 46.8 77.8, 50.6 72.0 Z M 52.4 71.2 C 56.6 76.4, 61.8 85.8, 64.0 97.8 L 58.7 95.0 C 56.5 85.2, 52.8 77.5, 49.4 72.0 Z" fill="#22364a" />
              </g>
            </motion.g>
            {strand(true)}
            {strand(false)}
            <motion.g initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={{ delay: RIBBON.slide[0], duration: 0.3 }}>
              <rect x={2.2} y={67.25} width={1.2} height={5.5} fill="#16243a" opacity={0.55} />
              <rect x={96.6} y={67.25} width={1.2} height={5.5} fill="#16243a" opacity={0.55} />
            </motion.g>
            <motion.g style={knot} initial={false}
              animate={revealed ? { scale: 1 } : { scale: [1, 1.012, 1] }}
              transition={revealed ? { duration: 0.2 } : { duration: 8, repeat: Infinity, ease: "easeInOut" }}>
              {loop("M 50 70 C 41.5 59.5, 25.5 59.8, 25.8 68.8 C 26.1 76.0, 41.0 74.2, 50 70", "M 50 70 C 41.5 60.5, 26.2 60.8, 26.4 68.8 C 26.6 75.2, 41.2 73.6, 50 70 Z", "M 48.5 68.8 C 41.0 60.2, 27.5 60.5, 26.2 67.8", RIBBON.loopA, true)}
              {loop("M 50 70 C 58.5 59.5, 74.5 59.8, 74.2 68.8 C 73.9 76.0, 59.0 74.2, 50 70", "M 50 70 C 58.5 60.5, 73.8 60.8, 73.6 68.8 C 73.4 75.2, 58.8 73.6, 50 70 Z", "M 51.5 68.8 C 59.0 60.2, 72.5 60.5, 73.8 67.8", RIBBON.loopB, false)}
              <motion.g style={knot} initial={false}
                animate={{ opacity: revealed ? 0 : 1, scale: revealed ? 0.5 : 1 }}
                transition={{ delay: untie.delay + untie.duration * 0.75, duration: 0.25 }}>
                <path d="M 47.2 66.5 C 48.9 65.9, 51.1 65.9, 52.8 66.5 C 53.6 68.7, 53.6 71.7, 52.8 73.9 C 51.1 74.5, 48.9 74.5, 47.2 73.9 C 46.4 71.7, 46.4 68.7, 47.2 66.5 Z" fill="url(#knot-wrap)" stroke="#162435" strokeWidth={0.35} />
                <path d="M 47.6 68.2 C 49.4 69.1, 50.8 70.6, 52.4 72.1" stroke="rgb(18 30 44 / 0.42)" strokeWidth={0.55} fill="none" strokeLinecap="round" />
                <path d="M 47.8 67.4 C 49.5 68.1, 51.0 69.4, 52.3 70.8" stroke="rgb(255 255 255 / 0.14)" strokeWidth={0.4} fill="none" strokeLinecap="round" />
              </motion.g>
            </motion.g>
            </g>
          </svg>
        </motion.div>
      </div>
      <motion.p className="pointer-events-none absolute inset-x-0 bottom-10 pb-[env(safe-area-inset-bottom)] text-center text-[10px] uppercase tracking-[0.28em] text-ink"
        initial={{ opacity: 0 }} animate={{ opacity: revealed ? 0 : 1 }}
        transition={revealed ? { duration: 0.3 } : { delay: 1.2, duration: 0.8, ease: "easeOut" }}>
        <motion.span className="block" initial={false}
          animate={{ opacity: revealed ? 0 : [0.4, 0.85, 0.4] }}
          transition={revealed ? { duration: 0.3 } : { delay: 1.2, duration: 3.5, repeat: Infinity, ease: "easeInOut" }}>
          EINLADUNG ÖFFNEN
        </motion.span>
      </motion.p>
      <button type="button" aria-label="Einladung öffnen" disabled={revealed} onClick={onOpen}
        className="absolute inset-0 cursor-pointer touch-manipulation border-0 bg-transparent outline-hidden" />
    </motion.div>
  );
}
