import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import laughPhoto from "@/assets/couple_laughing.jpg.asset.json";
import ringPhoto from "@/assets/ring_hand.jpg.asset.json";
import gazePhoto from "@/assets/couple_gaze.jpg.asset.json";

const PHOTOS = [
  { src: laughPhoto.url, caption: "Einfach wir", position: "40% 50%" },
  { src: ringPhoto.url, caption: "Sie hat Ja gesagt", position: "50% 50%" },
  { src: gazePhoto.url, caption: "Für immer du", position: "60% 40%" },
];

export function PolaroidTriptych() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();
  const activePhoto = activeIndex === null ? null : PHOTOS[activeIndex];
  const transition = { duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const };
  const browse = (step: number) => setActiveIndex(index => index === null ? null : (index + step + PHOTOS.length) % PHOTOS.length);

  const [active, setActive] = useState(1);
  const swipeX = useRef<number | null>(null);
  const step = (d: number) => setActive(i => (i + d + PHOTOS.length) % PHOTOS.length);
  const open = (index: number, target: HTMLButtonElement) => { opener.current = target; setActiveIndex(index); };

  function polaroid(index: number, placement: string, onPick: (target: HTMLButtonElement) => void, label: string) {
    const photo = PHOTOS[index];
    if (!photo) return null;
    return (
      <figure key={index} className={`group relative flex cursor-pointer flex-col rounded-none border border-taupe/45 bg-[#fbf9f4] p-[11px] pb-0 ${placement}`}>
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-background">
          <img src={photo.src} alt={photo.caption} style={{ objectPosition: photo.position }} width={768} height={960} loading="eager" fetchPriority="high" draggable={false} className="h-full w-full object-cover contrast-[0.98] brightness-[1.01]" />
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-[var(--baryt-veil)] mix-blend-multiply" />
          <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[var(--emulsion-shadow)]" />
        </div>
        <div className="relative flex h-[48px] items-center justify-center px-2 text-center">
          <figcaption className="whitespace-nowrap font-serif text-[14px] italic text-ink/80 sm:whitespace-normal sm:text-[13px] sm:leading-[1.18]">{photo.caption}</figcaption>
        </div>
        <Button variant="ghost" aria-label={label} onClick={event => onPick(event.currentTarget)} className="absolute inset-0 z-30 h-full w-full rounded-none p-0 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ink/60" />
      </figure>
    );
  }

  return (
    <section className="polaroid-atelier flex w-full flex-col items-center" aria-label="Unsere Geschichte">
      <style>{`
        .polaroid-atelier, .polaroid-viewer {
          --baryt-veil: color-mix(in srgb, var(--taupe) 10%, transparent);
          --emulsion-shadow: inset 0 1.5px 3px color-mix(in srgb, var(--ink) 16%, transparent), inset 0 -1px 0 color-mix(in srgb, var(--card) 60%, transparent);
          --viewer-backdrop: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <div className="mx-auto mt-12 flex w-full max-w-[21rem] flex-col items-center select-none sm:hidden">
        <div className="relative isolate flex h-[286px] w-full items-center justify-center touch-pan-y"
          onPointerDown={e => { swipeX.current = e.clientX; }}
          onPointerUp={e => { const start = swipeX.current; swipeX.current = null; if (start === null) return; const d = e.clientX - start; if (Math.abs(d) >= 30) step(d < 0 ? 1 : -1); }}>
          {PHOTOS.map((photo, idx) => {
            const diff = (idx - active + 3) % 3;
            const pose = diff === 0 ? { x: 0, y: 0, rotate: 0, scale: 1 } : diff === 2 ? { x: -66, y: 10, rotate: -5.5, scale: 0.86 } : { x: 66, y: 10, rotate: 5.5, scale: 0.86 };
            return (
              <motion.figure key={idx} initial={false} animate={pose} transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }} style={{ zIndex: diff === 0 ? 2 : 1 }}
                className={`absolute w-[196px] cursor-pointer rounded-none border border-taupe/50 bg-[#fbf9f4] p-[10px] pb-0 ${diff === 0 ? "shadow-[0_18px_36px_-15px_rgb(20_30_45/0.26)]" : "shadow-[0_10px_20px_-14px_rgb(20_30_45/0.16)]"}`}>
                <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-background">
                  <img src={photo.src} alt={photo.caption} style={{ objectPosition: photo.position }} width={768} height={960} loading="eager" fetchPriority="high" draggable={false} className="h-full w-full object-cover contrast-[0.98] brightness-[1.01]" />
                  <span aria-hidden className="pointer-events-none absolute inset-0 bg-[var(--baryt-veil)] mix-blend-multiply" />
                  <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[var(--emulsion-shadow)]" />
                </div>
                <div className="relative flex h-[44px] items-center justify-center px-1.5">
                  <figcaption className={`whitespace-nowrap font-serif text-[13.5px] italic text-ink/80 transition-opacity duration-200 ${diff === 0 ? "opacity-100" : "opacity-0"}`}>{photo.caption}</figcaption>
                </div>
                <button type="button" aria-label={diff === 0 ? `${photo.caption} – Foto vergrößern` : `${photo.caption} – nach vorn holen`}
                  onClick={e => (diff === 0 ? open(idx, e.currentTarget) : setActive(idx))}
                  className="absolute inset-0 z-30 h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-ink/60" />
              </motion.figure>
            );
          })}
        </div>
        <div className="mt-2 flex items-center justify-center gap-4 font-serif text-[12px] tracking-[0.2em] text-ink/45">
          <button type="button" aria-label="Vorheriges Foto" onClick={() => step(-1)} className="cursor-pointer px-1 hover:text-ink">‹</button>
          {["I", "II", "III"].map((n, idx) => (
            <span key={n} className="flex items-center gap-4">
              {idx > 0 && <span aria-hidden>·</span>}
              <button type="button" aria-label={`Foto ${idx + 1}`} aria-current={idx === active} onClick={() => setActive(idx)}
                className={`cursor-pointer ${idx === active ? "border-b border-ink/70 pb-0.5 text-ink" : "text-ink/35 hover:text-ink/70"}`}>{n}</button>
            </span>
          ))}
          <button type="button" aria-label="Nächstes Foto" onClick={() => step(1)} className="cursor-pointer px-1 hover:text-ink">›</button>
        </div>
      </div>
      <div className="mt-14 hidden sm:flex sm:flex-col sm:items-center">
        <div className="grid max-w-[640px] grid-cols-[182px_218px_182px] items-center gap-6">
          {PHOTOS.map((photo, idx) => polaroid(idx, "w-full shadow-[0_14px_30px_-18px_rgb(20_30_45/0.22)] transition-transform duration-500 hover:-translate-y-1", target => open(idx, target), `${photo.caption} – Foto vergrößern`))}
        </div>
      </div>

      <Dialog.Root open={activeIndex !== null} onOpenChange={open => { if (!open) setActiveIndex(null); }}>
        <Dialog.Portal forceMount>
          <AnimatePresence>
            {activePhoto && activeIndex !== null && (
              <Dialog.Content asChild forceMount aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus(); }}>
                <motion.div className="polaroid-viewer fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--viewer-backdrop)] p-6 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}
                  onClick={event => { if (event.target === event.currentTarget) setActiveIndex(null); }}
                  onKeyDown={event => { if (event.key === "ArrowLeft") { event.preventDefault(); browse(-1); } if (event.key === "ArrowRight") { event.preventDefault(); browse(1); } }}>
                  <motion.div className="my-auto flex w-[min(86vw,340px)] flex-col items-center" initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 8 }} transition={transition}>
                    <figure className="relative w-full rounded-none border border-taupe/60 bg-card p-4 pb-6 shadow-2xl">
                      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
                      <div className="relative z-10 mb-2 flex justify-end">
                        <Dialog.Close asChild><Button variant="link" className="h-auto p-0 font-serif text-[12.5px] italic text-ink/55 hover:text-ink">Schließen</Button></Dialog.Close>
                      </div>
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-background ring-1 ring-ink/[0.08]">
                        <img src={activePhoto.src} alt={activePhoto.caption} style={{ objectPosition: activePhoto.position }} className="h-full w-full object-cover contrast-[0.98] brightness-[1.01]" />
                        <span aria-hidden className="pointer-events-none absolute inset-0 bg-[var(--baryt-veil)] mix-blend-multiply" />
                        <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[var(--emulsion-shadow)]" />
                      </div>
                      <figcaption className="relative mt-4 text-center font-serif text-[18px] italic text-ink/85"><Dialog.Title asChild><p>{activePhoto.caption}</p></Dialog.Title></figcaption>
                    </figure>
                    <div className="mt-5 flex w-full items-center justify-center gap-1 text-cream">
                      <Button variant="link" className="h-auto px-2 py-2 font-serif text-[15px] text-cream hover:text-cream/80" onClick={() => browse(-1)}>Zurück</Button>
                      <span aria-live="polite" className="whitespace-nowrap font-serif text-[12px] tabular-nums">{activeIndex + 1} / 3</span>
                      <Button variant="link" className="h-auto px-2 py-2 font-serif text-[15px] text-cream hover:text-cream/80" onClick={() => browse(1)}>Weiter</Button>
                    </div>
                  </motion.div>
                </motion.div>
              </Dialog.Content>
            )}
          </AnimatePresence>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
