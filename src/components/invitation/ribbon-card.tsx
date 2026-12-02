import { motion } from "motion/react";
import { RIBBON, span } from "./ribbon-timeline";

const SILK = [0.45, 0, 0.2, 1] as const;
const FOLD = [0.6, 0.05, 0.25, 1] as const;
const knot = { transformBox: "fill-box", transformOrigin: "center" } as const;

/** Folded linen card tied with a navy silk ribbon. Tapping unties the bow, slides the ribbon off and folds the card open toward the viewer. */
export function RibbonCard({ opening, onOpen, onDone }: { opening: boolean; onOpen: () => void; onDone: () => void }) {
  const slide = span(RIBBON.slide), unfold = span(RIBBON.unfold), untie = span(RIBBON.untie);
  const band = (d: string, i: number) => (
    <motion.path key={d} d={d} stroke="url(#silk)" strokeWidth={5.5} fill="none" initial={false}
      animate={{ pathLength: opening ? 0 : 1, opacity: opening ? 0 : 1 }}
      transition={{ pathLength: { ...slide, delay: slide.delay + i * 0.05, ease: SILK }, opacity: { delay: slide.delay + slide.duration * 0.75, duration: 0.25 } }} />
  );
  const loop = (d: string, s: readonly [number, number]) => (
    <motion.path d={d} stroke="url(#silk)" strokeWidth={4.2} fill="none" strokeLinecap="round" initial={false}
      animate={{ pathLength: opening ? 0 : 1, opacity: opening ? 0 : 1 }}
      transition={{ pathLength: { ...span(s), ease: SILK }, opacity: { delay: s[1] - 0.12, duration: 0.15 } }} />
  );
  const tail = (d: string, tug: boolean) => (
    <motion.path d={d} stroke="url(#silk)" strokeWidth={4} fill="none" initial={false}
      animate={opening ? { pathLength: tug ? [1, 1.0, 0] : 0, y: tug ? [0, 2.5, 4] : 0, opacity: 0 } : { pathLength: 1, y: 0, opacity: 1 }}
      transition={opening
        ? tug ? { duration: RIBBON.loopA[1], times: [0, 0.45, 1], ease: SILK } : { delay: RIBBON.loopB[0], duration: RIBBON.loopB[1] - RIBBON.loopB[0], ease: SILK }
        : { duration: 0 }} />
  );
  // Each half is a two-sided leaf: front with the print, linen back. Top hinges at its top edge, bottom at its bottom edge, and both swing toward the viewer.
  const half = (top: boolean) => (
    <motion.div
      className="absolute inset-x-0 h-1/2 [transform-style:preserve-3d]"
      style={{ top: top ? 0 : "50%", transformOrigin: top ? "50% 0%" : "50% 100%" }}
      initial={false}
      animate={{ rotateX: opening ? (top ? 172 : -172) : 0 }}
      transition={{ ...unfold, delay: unfold.delay + (top ? 0 : 0.2), ease: FOLD }}
    >
      <div className="absolute inset-0 overflow-hidden bg-card [backface-visibility:hidden]">
        <div className="absolute inset-0 opacity-30 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        {top ? (
          <div className="absolute inset-x-0 bottom-[30%] flex flex-col items-center text-ink">
            <span className="text-[9px] uppercase tracking-[0.55em] text-ink/60">Save the Date</span>
            <span className="mt-3 font-serif text-4xl font-light tracking-[0.2em]">A <span className="font-script text-3xl tracking-normal text-slate">&amp;</span> M</span>
          </div>
        ) : (
          <div className="absolute inset-x-0 top-[48%] text-center font-serif text-sm italic tracking-[0.3em] text-ink/70">25 · 06 · 2027</div>
        )}
        <div className={`absolute inset-x-0 h-6 ${top ? "bottom-0 bg-linear-to-t" : "top-0 bg-linear-to-b"} from-[rgb(20_30_45/0.07)] to-transparent`} />
        <motion.div className="absolute inset-0 bg-[rgb(20_30_45)]" initial={false}
          animate={{ opacity: opening ? 0.22 : 0 }} transition={{ ...unfold, delay: unfold.delay + (top ? 0 : 0.2), ease: FOLD }} />
      </div>
      <div className="absolute inset-0 bg-[#ece6dc] [backface-visibility:hidden] [transform:rotateX(180deg)]">
        <div className="absolute inset-0 opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      </div>
    </motion.div>
  );

  return (
    <motion.div className="fixed inset-0 z-20 grid place-items-center px-6" initial={false}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ delay: opening ? RIBBON.unfold[1] - 0.45 : 0, duration: 0.5 }}
      onAnimationComplete={() => { if (opening) onDone(); }}
      style={{ pointerEvents: opening ? "none" : "auto" }}>
      <button type="button" aria-label="Karte öffnen" onClick={onOpen} className="flex flex-col items-center outline-hidden [perspective:1600px]">
        <motion.div className="relative aspect-[5/7] w-[min(72vw,20rem)] [transform-style:preserve-3d]"
          initial={{ opacity: 0, y: 14, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}>
          <motion.div aria-hidden className="absolute -inset-x-2 -bottom-4 top-6 rounded-[50%] bg-[rgb(20_30_45/0.28)] blur-xl" initial={false}
            animate={{ opacity: opening ? 0 : 1 }} transition={{ ...unfold }} />
          {half(true)}
          {half(false)}
          <svg viewBox="0 0 100 140" className="pointer-events-none absolute -inset-x-[3%] inset-y-0 h-full w-[106%] overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="silk" gradientUnits="userSpaceOnUse" x1="20" y1="40" x2="80" y2="100">
                <stop offset="0" stopColor="#22364a" />
                <stop offset="0.48" stopColor="#3d5872" />
                <stop offset="0.56" stopColor="#2a4058" />
                <stop offset="1" stopColor="#1c2d3e" />
              </linearGradient>
              <motion.linearGradient id="sheen" gradientUnits="userSpaceOnUse" y1="60" y2="80"
                initial={{ x1: -60, x2: -20 }} animate={{ x1: [-60, 120], x2: [-20, 160] }}
                transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 3.5, ease: "easeInOut" }}>
                <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#c9d6e2" stopOpacity="0.55" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </motion.linearGradient>
            </defs>
            {["M-1.5 70 L50 70", "M101.5 70 L50 70"].map(band)}
            <motion.g style={knot} initial={false}
              animate={opening ? { scale: 1 } : { scale: [1, 1.012, 1] }}
              transition={opening ? { duration: 0.2 } : { duration: 8, repeat: Infinity, ease: "easeInOut" }}>
              {loop("M50 70 C 38 56, 24 60, 30 68 C 34 74, 44 72, 50 70", RIBBON.loopA)}
              {loop("M50 70 C 62 56, 76 60, 70 68 C 66 74, 56 72, 50 70", RIBBON.loopB)}
              {tail("M49 71 C 45 80, 42 88, 37 98", false)}
              {tail("M51 71 C 55 80, 58 88, 64 97", true)}
              <motion.rect x={46.5} y={67} width={7} height={6.5} rx={2} fill="#22364a" style={knot} initial={false}
                animate={{ opacity: opening ? 0 : 1, scale: opening ? 0.5 : 1 }}
                transition={{ delay: untie.delay + untie.duration * 0.75, duration: 0.25 }} />
              <g fill="none" stroke="url(#sheen)" strokeWidth={2} strokeLinecap="round" opacity={opening ? 0 : 1}>
                <path d="M50 70 C 38 56, 24 60, 30 68" />
                <path d="M50 70 C 62 56, 76 60, 70 68" />
              </g>
            </motion.g>
            <rect x={-1.5} y={68.6} width={103} height={1} fill="url(#sheen)" opacity={opening ? 0 : 0.8} />
          </svg>
        </motion.div>
        <motion.span className="mt-10 text-[10px] uppercase tracking-[0.45em] text-ink/55" initial={{ opacity: 0 }}
          animate={{ opacity: opening ? 0 : [0.5, 0.9, 0.5] }} transition={opening ? { duration: 0.3 } : { delay: 1.2, duration: 4, repeat: Infinity }}>
          Zum Öffnen antippen
        </motion.span>
      </button>
    </motion.div>
  );
}
