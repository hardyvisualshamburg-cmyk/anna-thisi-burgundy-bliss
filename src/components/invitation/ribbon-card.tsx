import { motion } from "motion/react";
import { RIBBON, span } from "./ribbon-timeline";

const SILK = [0.45, 0, 0.2, 1] as const;
const FOLD = [0.65, 0, 0.25, 1] as const;

/** Folded linen card tied with a navy silk ribbon. Tapping unties the bow, slides the ribbon off and folds the card open. */
export function RibbonCard({ opening, onOpen, onDone }: { opening: boolean; onOpen: () => void; onDone: () => void }) {
  const untie = span(RIBBON.untie), slide = span(RIBBON.slide), unfold = span(RIBBON.unfold);
  const band = (d: string, i: number) => (
    <g key={d}>
      <motion.path d={d} stroke="url(#silk)" strokeWidth={5.5} fill="none" initial={false}
        animate={{ pathLength: opening ? 0 : 1, opacity: opening ? 0 : 1 }}
        transition={{ pathLength: { ...slide, delay: slide.delay + i * 0.04, ease: SILK }, opacity: { delay: slide.delay + slide.duration * 0.7, duration: 0.3 } }} />
    </g>
  );
  const loop = (d: string, dir: 1 | -1) => (
    <motion.path d={d} stroke="url(#silk)" strokeWidth={4.2} fill="none" strokeLinecap="round"
      style={{ originX: "50px", originY: "70px" }} initial={false}
      animate={opening ? { pathLength: 0, rotate: dir * 18, opacity: 0 } : { pathLength: 1, rotate: [0, dir * 2.5, 0], opacity: 1 }}
      transition={opening ? { ...untie, ease: SILK, opacity: { delay: untie.delay + untie.duration * 0.8, duration: 0.2 } } : { rotate: { duration: 5.5, repeat: Infinity, ease: "easeInOut" }, duration: 0 }} />
  );
  const tail = (d: string, dir: 1 | -1) => (
    <motion.path d={d} stroke="url(#silk)" strokeWidth={4} fill="none" strokeLinecap="butt" initial={false}
      style={{ originX: "50px", originY: "70px" }}
      animate={opening ? { pathLength: 0, x: dir * 6, opacity: 0 } : { pathLength: 1, rotate: [0, dir * -2, 0], opacity: 1 }}
      transition={opening ? { delay: untie.delay + 0.25, duration: untie.duration, ease: SILK } : { rotate: { duration: 6.5, repeat: Infinity, ease: "easeInOut" }, duration: 0 }} />
  );
  const half = (top: boolean) => (
    <motion.div
      className="absolute inset-x-0 h-1/2 overflow-hidden bg-card [backface-visibility:hidden]"
      style={{ top: top ? 0 : "50%", transformOrigin: top ? "50% 100%" : "50% 0%" }}
      initial={false}
      animate={{ rotateX: opening ? (top ? 100 : -100) : 0 }}
      transition={{ ...unfold, delay: unfold.delay + (top ? 0 : 0.18), ease: FOLD }}
    >
      <div className="absolute inset-0 opacity-30 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      {top ? (
        <div className="absolute inset-x-0 bottom-[30%] flex flex-col items-center text-ink">
          <span className="text-[9px] uppercase tracking-[0.55em] text-ink/60">Save the Date</span>
          <span className="mt-3 font-serif text-4xl font-light tracking-[0.2em]">A <span className="font-script text-3xl tracking-normal text-slate">&amp;</span> M</span>
        </div>
      ) : (
        <div className="absolute inset-x-0 top-[48%] text-center font-serif text-sm italic tracking-[0.3em] text-ink/70">25 · 06 · 2027</div>
      )}
      <motion.div className={`absolute inset-0 ${top ? "bg-linear-to-t" : "bg-linear-to-b"} from-[rgb(20_30_45/0.35)] to-transparent`}
        initial={false} animate={{ opacity: opening ? 1 : 0.08 }} transition={{ ...unfold, ease: FOLD }} />
    </motion.div>
  );

  return (
    <motion.div className="fixed inset-0 z-20 grid place-items-center px-6" initial={false}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ delay: opening ? RIBBON.unfold[1] - 0.45 : 0, duration: 0.5 }}
      onAnimationComplete={() => { if (opening) onDone(); }}
      style={{ pointerEvents: opening ? "none" : "auto" }}>
      <button type="button" aria-label="Karte öffnen" onClick={onOpen} className="group flex flex-col items-center outline-hidden">
        <motion.div className="relative aspect-[5/7] w-[min(72vw,20rem)] [perspective:1400px] [transform-style:preserve-3d]"
          initial={{ opacity: 0, y: 14, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}>
          <motion.div aria-hidden className="absolute -inset-x-2 -bottom-4 top-6 rounded-[50%] bg-[rgb(20_30_45/0.28)] blur-xl" initial={false}
            animate={{ opacity: opening ? 0 : 1 }} transition={{ ...unfold }} />
          {half(true)}
          {half(false)}
          <svg viewBox="0 0 100 140" className="pointer-events-none absolute -inset-x-[3%] inset-y-0 h-full w-[106%] overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="silk" gradientUnits="userSpaceOnUse" x1="20" y1="40" x2="80" y2="100">
                <stop offset="0" stopColor="#1a2b3c" />
                <stop offset="0.45" stopColor="#3b5670" />
                <stop offset="0.55" stopColor="#22364a" />
                <stop offset="1" stopColor="#152230" />
              </linearGradient>
            </defs>
            {["M-1.5 70 L50 70", "M101.5 70 L50 70"].map(band)}
            {loop("M50 70 C 38 56, 24 60, 30 68 C 34 74, 44 72, 50 70", -1)}
            {loop("M50 70 C 62 56, 76 60, 70 68 C 66 74, 56 72, 50 70", 1)}
            {tail("M49 71 C 45 80, 42 88, 37 98", -1)}
            {tail("M51 71 C 55 80, 58 88, 64 97", 1)}
            <motion.rect x={46.5} y={67} width={7} height={6.5} rx={2} fill="#22364a" initial={false}
              animate={{ opacity: opening ? 0 : 1, scale: opening ? 0.6 : 1 }} style={{ originX: "50px", originY: "70px" }}
              transition={{ delay: untie.delay + untie.duration * 0.7, duration: 0.3 }} />
          </svg>
        </motion.div>
        <motion.span className="mt-10 text-[10px] uppercase tracking-[0.45em] text-ink/55" initial={{ opacity: 0 }}
          animate={{ opacity: opening ? 0 : [0.45, 1, 0.45] }} transition={opening ? { duration: 0.3 } : { delay: 1.2, duration: 3, repeat: Infinity }}>
          Zum Öffnen antippen
        </motion.span>
      </button>
    </motion.div>
  );
}
