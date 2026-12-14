import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import anthem from "@/assets/stark_wie_noch_nie.mp3.asset.json";

/** Secret: five quick taps on the date play the 1860 anthem with a quiet "Löwen-Alarm" banner. */
export function useLionAnthem() {
  const taps = useRef<number[]>([]);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);
  const stop = useCallback(() => { audio.current?.pause(); if (audio.current) audio.current.currentTime = 0; setOn(false); }, []);
  const tap = useCallback(() => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1500), now];
    if (taps.current.length < 5) return;
    taps.current = [];
    audio.current ??= new Audio(anthem.url);
    audio.current.onended = () => setOn(false);
    audio.current.currentTime = 0;
    void audio.current.play().catch(() => {});
    setOn(true);
  }, []);
  useEffect(() => {
    if (!on) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && stop();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [on, stop]);
  useEffect(() => () => audio.current?.pause(), []);
  return { tap, on, stop };
}

export function LionAnthemBanner({ on, stop }: { on: boolean; stop: () => void }) {
  const reduce = !!useReducedMotion();
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {on && (
        <motion.div role="status" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-[22rem] bg-[#fbf9f4] text-center shadow-[0_14px_30px_-12px_rgb(43_62_70/0.35)] ring-1 ring-taupe/45">
          <div aria-hidden className="h-2.5 w-full" style={{ background: "repeating-linear-gradient(90deg,#6cace4 0 14px,#fff 14px 28px)" }} />
          <div className="px-5 pb-4 pt-3.5">
            <p className="font-serif text-[11px] uppercase tracking-[0.3em] text-ink/80">Löwen-Alarm</p>
            <p className="mt-1.5 font-serif text-[17px] italic leading-snug text-ink">Matthias ist jetzt sehr gerührt.</p>
            <p className="mt-0.5 font-serif text-[13px] italic text-ink/65">„Stark wie noch nie“ – Einmal Löwe, immer Löwe.</p>
            <button type="button" onClick={stop} className="mt-3 border border-ink/30 px-4 py-1 font-serif text-[11px] uppercase tracking-[0.24em] text-ink transition-colors hover:border-ink cursor-pointer">Ruhe bitte</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
