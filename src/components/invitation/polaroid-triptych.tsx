import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";

const PHOTOS = [
  { src: pubPhoto.url, caption: "Matthias in seinem Element", tape: "-rotate-[2deg]" },
  { src: storyRing, caption: "Sie hat Ja gesagt", tape: "rotate-[1.5deg]" },
  { src: selfiePhoto.url, caption: "Ganz der Romantiker", tape: "-rotate-[1.2deg]" },
];
const TORN_EDGE = "polygon(2% 0%, 98% 0%, 100% 22%, 97% 48%, 100% 74%, 98% 100%, 2% 100%, 0% 75%, 3% 49%, 0% 23%)";

export function PolaroidTriptych() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();
  const activePhoto = activeIndex === null ? null : PHOTOS[activeIndex];
  const transition = { duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const };
  const browse = (step: number) => setActiveIndex(index => index === null ? null : (index + step + PHOTOS.length) % PHOTOS.length);

  function polaroid(index: number, placement: string) {
    const photo = PHOTOS[index];
    if (!photo) return null;
    return (
      <figure className={`group relative flex shrink-0 flex-col rounded-[1.5px] bg-card p-[8px] pb-0 ring-1 ring-taupe/45 shadow-[var(--photo-shadow)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-30 hover:-translate-y-1.5 hover:rotate-0 motion-reduce:transition-none ${placement}`}>
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        <span aria-hidden className={`pointer-events-none absolute -top-[7.5px] left-1/2 z-20 h-[15px] w-[56px] -translate-x-1/2 border-y border-taupe/40 bg-[var(--tape-paper)] bg-linear-to-r from-card/20 via-transparent to-taupe/10 shadow-[var(--tape-shadow)] ${photo.tape}`} style={{ clipPath: TORN_EDGE }} />
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream after:pointer-events-none after:absolute after:inset-0 after:shadow-[var(--emulsion-shadow)]">
          <img src={photo.src} alt={photo.caption} width={768} height={960} loading="eager" fetchPriority="high" className="h-full w-full object-cover" />
        </div>
        <div className="flex min-h-[46px] items-center justify-center px-1.5 py-2 text-center">
          <figcaption className="font-serif text-[13.5px] italic leading-[1.16] text-ink/80 sm:text-[14.5px]">{photo.caption}</figcaption>
        </div>
        <Button variant="ghost" aria-label={`${photo.caption} – Foto vergrößern`} onClick={event => { opener.current = event.currentTarget; setActiveIndex(index); }} className="absolute inset-0 z-30 h-full w-full rounded-[1.5px] p-0 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ink/60" />
      </figure>
    );
  }

  return (
    <section className="polaroid-atelier w-full" aria-label="Unsere Geschichte">
      <style>{`
        .polaroid-atelier, .polaroid-viewer {
          --photo-shadow: 0 14px 30px -12px color-mix(in srgb, var(--ink) 26%, transparent), 0 3px 7px -2px color-mix(in srgb, var(--ink) 10%, transparent);
          --tape-paper: color-mix(in srgb, color-mix(in srgb, var(--taupe) 60%, var(--cream)) 52%, transparent);
          --tape-shadow: 0 1px 2px color-mix(in srgb, var(--ink) 7%, transparent);
          --emulsion-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 8%, transparent);
          --viewer-backdrop: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <div className="flex w-full flex-col items-center sm:flex-row sm:items-center sm:justify-center">
        {polaroid(1, "order-1 w-[min(58vw,218px)] -rotate-[1.2deg] z-20 sm:order-2 sm:w-[208px] sm:-rotate-[0.5deg]")}
        <div className="order-2 -mt-2 flex w-full max-w-[348px] items-start justify-center gap-3.5 sm:contents">
          {polaroid(0, "w-[46%] max-w-[162px] -rotate-[3.2deg] z-10 sm:order-1 sm:w-[186px] sm:max-w-none sm:-rotate-[3.8deg] sm:translate-x-3 sm:translate-y-3 sm:hover:-translate-y-1.5")}
          {polaroid(2, "w-[46%] max-w-[162px] rotate-[2.8deg] translate-y-2 z-10 sm:order-3 sm:w-[186px] sm:max-w-none sm:rotate-[3.4deg] sm:-translate-x-3 sm:translate-y-2.5 sm:hover:-translate-y-1.5")}
        </div>
      </div>
      <p className="mt-5 text-center font-serif text-[12.5px] italic text-ink/45">Foto antippen zum Vergrößern</p>

      <Dialog.Root open={activeIndex !== null} onOpenChange={open => { if (!open) setActiveIndex(null); }}>
        <Dialog.Portal forceMount>
          <AnimatePresence>
            {activePhoto && activeIndex !== null && (
              <Dialog.Content asChild forceMount aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus(); }}>
                <motion.div className="polaroid-viewer fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--viewer-backdrop)] p-6 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}
                  onClick={event => { if (event.target === event.currentTarget) setActiveIndex(null); }}
                  onKeyDown={event => { if (event.key === "ArrowLeft") { event.preventDefault(); browse(-1); } if (event.key === "ArrowRight") { event.preventDefault(); browse(1); } }}>
                  <motion.div className="my-auto flex w-[min(86vw,340px)] flex-col items-center" initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 8 }} transition={transition}>
                    <figure className="w-full rounded-[2px] bg-card p-3 pb-5 shadow-2xl">
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream after:pointer-events-none after:absolute after:inset-0 after:shadow-[var(--emulsion-shadow)]">
                        <img src={activePhoto.src} alt={activePhoto.caption} className="h-full w-full object-cover" />
                      </div>
                      <figcaption className="mt-4 text-center font-serif text-[18px] italic text-ink/85"><Dialog.Title asChild><p>{activePhoto.caption}</p></Dialog.Title></figcaption>
                    </figure>
                    <div className="mt-5 flex w-full items-center justify-center gap-1 text-cream">
                      <Button variant="link" className="h-auto px-2 py-2 font-serif text-[15px] text-cream hover:text-cream/80" onClick={() => browse(-1)}>Vorheriges</Button>
                      <span aria-live="polite" className="whitespace-nowrap font-sans text-[11px] tabular-nums">{activeIndex + 1} / 3</span>
                      <Button variant="link" className="h-auto px-2 py-2 font-serif text-[15px] text-cream hover:text-cream/80" onClick={() => browse(1)}>Nächstes</Button>
                    </div>
                    <Dialog.Close asChild><Button variant="link" className="mt-1 h-auto py-2 font-sans text-[10px] uppercase tracking-[0.2em] text-cream/85 hover:text-cream">Schließen</Button></Dialog.Close>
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