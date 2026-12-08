import { motion } from "motion/react";
import { RIBBON, span } from "./ribbon-timeline";

const SILK = [0.45, 0, 0.2, 1] as const;
const FOLD = [0.6, 0.05, 0.25, 1] as const;

/** Folded linen card with a split navy silk band and rectangular linen label. Tapping draws the band apart and folds the card open toward the viewer. */
export function RibbonCard({ opening, open, onOpen, onDone }: { opening: boolean; open: boolean; onOpen: () => void; onDone: () => void }) {
  const revealed = opening || open;
  const slide = span(RIBBON.slide), unfold = span(RIBBON.unfold), release = span(RIBBON.untie);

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
          <div className="absolute inset-x-0 top-[44%] -translate-y-1/2 text-center">
            <p className="font-sans text-[9.5px] uppercase tracking-[0.42em] text-ink/55">SAVE THE DATE</p>
            <div aria-hidden className="mx-auto mt-3 h-px w-7 bg-taupe/60" />
          </div>
        ) : (
          <div className="absolute inset-x-0 top-[58%] -translate-y-1/2 flex flex-col items-center gap-1.5 text-center">
            <span className="font-serif text-[15px] tracking-[0.26em] lining-nums tabular-nums text-ink/80">25 · 06 · 2027</span>
            <span className="font-sans text-[9.5px] uppercase tracking-[0.38em] text-ink/50">NANDLSTADT</span>
          </div>
        )}
        <div className={`absolute inset-x-[10px] border-x border-taupe/55 ${top ? "top-[10px] bottom-0 border-t" : "top-0 bottom-[10px] border-b"}`} />
        <div className={`absolute inset-x-0 h-6 ${top ? "bottom-0 bg-linear-to-t" : "top-0 bg-linear-to-b"} from-[rgb(20_30_45/0.07)] to-transparent`} />
        <motion.div className="absolute inset-0 bg-[rgb(20_30_45)]" initial={false}
          animate={{ opacity: revealed ? 0.22 : 0 }} transition={{ ...unfold, delay: unfold.delay + (top ? 0 : 0.2), ease: FOLD }} />
      </div>
      <div className="absolute inset-0 bg-background [backface-visibility:hidden] [transform:rotateX(180deg)]">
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
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6 py-10 [perspective:1600px]">
        <div className="flex flex-col items-center">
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

            <div aria-hidden className="absolute -inset-x-[3px] top-1/2 z-10 h-[30px] -translate-y-1/2">
              {(["left", "right"] as const).map((side) => (
                <motion.div key={side}
                  className={`absolute inset-y-0 ${side === "left" ? "left-0 right-1/2" : "left-1/2 right-0"} overflow-hidden border-y border-taupe/25 bg-ink bg-linear-to-b from-white/10 via-transparent to-black/20 shadow-[0_5px_12px_-2px_rgb(20_30_45/0.25)]`}
                  initial={false}
                  animate={revealed
                    ? { x: side === "left" ? ["0%", "-4%", "-112%"] : ["0%", "4%", "112%"], opacity: [1, 1, 0] }
                    : { x: "0%", opacity: 1 }}
                  transition={revealed
                    ? { ...slide, times: [0, 0.18, 1], ease: SILK, opacity: { ...slide, times: [0, 0.72, 1], ease: "easeInOut" } }
                    : { duration: 0 }}>
                  <div className="absolute inset-0 opacity-20 mix-blend-soft-light" style={{ backgroundImage: "var(--paper-noise)" }} />
                  <span className={`absolute inset-y-0 ${side === "left" ? "left-0" : "right-0"} w-[3px] bg-ink brightness-75`} />
                </motion.div>
              ))}
              <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                <motion.div data-medallion
                  className="relative rounded-[2px] border border-taupe/75 bg-card px-6 py-3 text-ink shadow-[0_6px_18px_-4px_rgb(20_30_45/0.26),0_1px_2px_rgb(20_30_45/0.12)]"
                  initial={false}
                  animate={revealed ? { scale: [1, 1.03, 0.96], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
                  transition={open ? { duration: 0 } : { ...release, times: [0, 0.3, 1], ease: SILK, opacity: { ...release, times: [0, 0.55, 1], ease: "easeInOut" } }}>
                  <div className="pointer-events-none absolute inset-0 opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
                  <span className="pointer-events-none absolute inset-[3px] border border-taupe/45" />
                  <span data-medallion-text className="relative whitespace-nowrap font-serif text-[25px] font-normal leading-none tracking-[0.14em] text-ink">A <span className="-ml-[0.06em] mr-[0.02em] font-serif text-[0.86em] font-light italic text-ink/70">&amp;</span> M</span>
                </motion.div>
              </div>
            </div>
          </motion.div>
          <motion.p className="mt-7 text-center font-serif text-[14px] italic tracking-[0.04em] text-ink/60"
            initial={{ opacity: 0 }} animate={{ opacity: revealed ? 0 : 1 }}
            transition={revealed ? { duration: 0.3 } : { delay: 1.2, duration: 0.8, ease: "easeOut" }}>
            Zum Öffnen berühren
          </motion.p>
        </div>
      </div>
      <button type="button" aria-label="Einladung öffnen" disabled={revealed} onClick={onOpen}
        className="absolute inset-0 cursor-pointer touch-manipulation border-0 bg-transparent outline-hidden" />
    </motion.div>
  );
}
