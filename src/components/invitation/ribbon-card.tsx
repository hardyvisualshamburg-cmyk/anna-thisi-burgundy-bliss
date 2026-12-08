import { motion } from "motion/react";
import { Button } from "@/components/ui/button";

const OPEN_EASE = [0.22, 1, 0.36, 1] as const;

// Cover-only material roles reuse the global stationery palette; no image loading.
const VELLUM_MATERIAL = `
  .vellum-cover {
    --vellum-shadow: color-mix(in srgb, var(--ink) 22%, transparent);
    --vellum-card-shadow: color-mix(in srgb, var(--ink) 26%, transparent);
    --vellum-highlight: color-mix(in srgb, var(--card) 75%, transparent);
    --vellum-left: color-mix(in srgb, var(--card) 62%, transparent);
    --vellum-right: color-mix(in srgb, var(--card) 66%, transparent);
    --vellum-wash: radial-gradient(ellipse 68% 42% at 36% 42%, color-mix(in srgb, var(--wash-blue) 17%, transparent), transparent 72%), radial-gradient(ellipse 62% 40% at 66% 56%, color-mix(in srgb, var(--wash-olive) 14%, transparent), transparent 72%), radial-gradient(ellipse 75% 50% at 50% 50%, color-mix(in srgb, var(--wash-taupe) 16%, transparent), transparent 78%);
    --vellum-vignette: radial-gradient(ellipse at 50% 45%, transparent 55%, color-mix(in srgb, var(--taupe) 18%, transparent));
    --vellum-light: linear-gradient(135deg, color-mix(in srgb, var(--card) 35%, transparent), transparent, color-mix(in srgb, var(--wash-taupe) 12%, transparent));
    --vellum-right-light: linear-gradient(225deg, color-mix(in srgb, var(--card) 40%, transparent), transparent, color-mix(in srgb, var(--wash-taupe) 12%, transparent));
    --vellum-left-shadow: 2px 0 10px -3px color-mix(in srgb, var(--ink) 8%, transparent);
    --vellum-right-shadow: -6px 0 16px -4px color-mix(in srgb, var(--ink) 15%, transparent);
  }
`;

/** Pre-mounted frosted vellum gatefold over a printed deckle-paper card. */
export function RibbonCard({ opening, open, onOpen, onDone }: { opening: boolean; open: boolean; onOpen: () => void; onDone: () => void }) {
  const revealed = opening || open;
  const wing = (left: boolean) => (
    <motion.div
      data-vellum-wing={left ? "left" : "right"}
      aria-hidden
      className={`absolute inset-y-0 w-[51.5%] border-y border-card/55 backdrop-blur-[2.2px] [backface-visibility:hidden] [transform-style:preserve-3d] will-change-transform ${left
        ? "left-0 z-10 origin-left border-l border-r border-r-card/40 bg-[var(--vellum-left)] shadow-[var(--vellum-left-shadow)]"
        : "right-0 z-20 origin-right border-l border-r border-l-card/80 bg-[var(--vellum-right)] shadow-[var(--vellum-right-shadow)]"}`}
      initial={false}
      animate={revealed ? { rotateY: left ? -122 : 122, opacity: [1, 0.92, 0] } : { rotateY: 0, opacity: 1 }}
      transition={open ? { duration: 0 } : { delay: revealed ? (left ? 0.24 : 0.06) : 0, duration: 1.35, ease: OPEN_EASE }}
    >
      <div className="absolute inset-0 opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      <div className={`absolute inset-0 ${left ? "bg-[image:var(--vellum-light)]" : "bg-[image:var(--vellum-right-light)]"}`} />
    </motion.div>
  );

  return (
    <motion.div
      data-layer="cover"
      aria-hidden={open}
      inert={open}
      className="vellum-cover fixed inset-0 z-20 h-[100dvh] min-h-[100dvh] overflow-hidden bg-background will-change-transform"
      initial={false}
      animate={{ opacity: revealed ? 0 : 1 }}
      transition={open ? { duration: 0 } : { delay: revealed ? 1.7 : 0, duration: 0.65 }}
      onAnimationComplete={() => { if (opening) onDone(); }}
      style={{ pointerEvents: open ? "none" : "auto" }}
    >
      <style>{VELLUM_MATERIAL}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--vellum-vignette)]" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6">
        <div className="relative aspect-[5/7] w-[min(86vw,20.5rem)] max-w-[calc((100dvh-9rem)*5/7)] [perspective:1800px]">
          <motion.div aria-hidden className="absolute -inset-x-3 -bottom-5 top-6 rounded-[50%] bg-[var(--vellum-shadow)] blur-2xl"
            initial={false} animate={{ opacity: revealed ? 0 : 1 }}
            transition={open ? { duration: 0 } : { delay: revealed ? 1.3 : 0, duration: 0.65 }} />
          <motion.div className="absolute inset-0 overflow-hidden rounded-[2px] bg-card shadow-[0_18px_42px_-16px_var(--vellum-card-shadow)] will-change-transform"
            initial={false} animate={{ scale: revealed ? 1.03 : 1 }}
            transition={open ? { duration: 0 } : { delay: revealed ? 0.35 : 0, duration: 1.4, ease: OPEN_EASE }}>
            <div aria-hidden className="absolute inset-0 opacity-30 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
            <div aria-hidden className="absolute inset-0 bg-[image:var(--vellum-wash)]" />
            <div aria-hidden className="pointer-events-none absolute inset-[12px] border border-taupe/45 shadow-[inset_0_1px_0_var(--vellum-highlight)]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <p className="font-serif text-[13px] italic tracking-[0.06em] text-teal">Wir haben uns verlobt</p>
              <div className="mt-4 flex flex-col items-center font-script leading-[1.05] text-ink">
                <span className="text-[2.75rem] sm:text-[3.05rem]">Anna-Lena</span>
                <span className="my-0.5 font-serif text-[1.15rem] italic text-sage">&amp;</span>
                <span className="text-[2.75rem] sm:text-[3.05rem]">Matthias</span>
              </div>
              <span aria-hidden className="my-5 h-6 w-px bg-taupe/65" />
              <p className="font-serif text-[16px] italic tracking-[0.04em] text-ink/85">25. Juni 2027</p>
              <p className="mt-1.5 font-sans text-[9.5px] uppercase tracking-[0.34em] text-ink/55">Nandlstadt</p>
            </div>
          </motion.div>
          {wing(true)}
          {wing(false)}
        </div>
      </div>
      <motion.p className="pointer-events-none absolute inset-x-0 bottom-10 pb-[env(safe-area-inset-bottom)] text-center font-serif text-[14px] italic tracking-[0.04em] text-ink/65"
        initial={false} animate={{ opacity: revealed ? 0 : [0.45, 0.85, 0.45] }}
        transition={revealed ? { duration: open ? 0 : 0.25 } : { duration: 3.5, repeat: Infinity, ease: "easeInOut" }}>
        Zum Öffnen berühren
      </motion.p>
      <Button type="button" variant="ghost" aria-label="Einladung öffnen" disabled={revealed} onClick={onOpen}
        className="absolute inset-0 z-30 h-full w-full cursor-pointer touch-manipulation rounded-none border-0 bg-transparent p-0 hover:bg-transparent focus-visible:ring-inset" />
    </motion.div>
  );
}
