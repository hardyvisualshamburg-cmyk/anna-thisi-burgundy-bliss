import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";

const PHOTOS = [
  { src: pubPhoto.url, caption: "Matthias in seinem Element" },
  { src: storyRing, caption: "Sie hat Ja gesagt" },
  { src: selfiePhoto.url, caption: "Ganz der Romantiker" },
];

export function PolaroidTriptych() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();
  const activePhoto = activeIndex === null ? null : PHOTOS[activeIndex];
  const transition = { duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const };
  const browse = (step: number) => setActiveIndex(index => index === null ? null : (index + step + PHOTOS.length) % PHOTOS.length);

  function polaroid(index: number, placement: string, framePadding: string) {
    const photo = PHOTOS[index];
    if (!photo) return null;
    return (
      <figure className={`group relative flex cursor-pointer flex-col rounded-none border border-taupe/55 bg-card shadow-[var(--photo-shadow)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-taupe/85 hover:shadow-[var(--photo-hover-shadow)] ${framePadding} ${placement}`}>
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        <span aria-hidden className="pointer-events-none absolute inset-[4px] border border-taupe/25" />
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-background ring-1 ring-ink/[0.08]">
          <img src={photo.src} alt={photo.caption} width={768} height={960} loading="eager" fetchPriority="high" className="h-full w-full object-cover contrast-[0.98] brightness-[1.01] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]" />
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-[var(--baryt-veil)] mix-blend-multiply" />
          <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[var(--emulsion-shadow)]" />
        </div>
        <div className="relative flex min-h-[46px] items-center justify-center px-2 py-2.5 text-center">
          <figcaption className="font-serif text-[13px] font-normal italic leading-[1.2] tracking-[0.02em] text-ink/75 sm:text-[14px]">{photo.caption}</figcaption>
        </div>
        <Button variant="ghost" aria-label={`${photo.caption} – Foto vergrößern`} onClick={event => { opener.current = event.currentTarget; setActiveIndex(index); }} className="absolute inset-0 z-30 h-full w-full rounded-none p-0 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ink/60" />
      </figure>
    );
  }

  return (
    <section className="polaroid-atelier flex w-full flex-col items-center" aria-label="Unsere Geschichte">
      <style>{`
        .polaroid-atelier, .polaroid-viewer {
          --photo-shadow: 0 14px 30px -18px color-mix(in srgb, var(--ink) 22%, transparent), 0 2px 6px -2px color-mix(in srgb, var(--ink) 6%, transparent);
          --photo-hover-shadow: 0 20px 38px -16px color-mix(in srgb, var(--ink) 26%, transparent);
          --baryt-veil: color-mix(in srgb, var(--taupe) 10%, transparent);
          --emulsion-shadow: inset 0 1.5px 3px color-mix(in srgb, var(--ink) 16%, transparent), inset 0 -1px 0 color-mix(in srgb, var(--card) 60%, transparent);
          --viewer-backdrop: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <div className="grid w-full max-w-[344px] grid-cols-2 items-center gap-3.5 sm:max-w-[640px] sm:grid-cols-[180px_224px_180px] sm:justify-center sm:gap-6">
        {polaroid(1, "col-span-2 mx-auto w-[min(72vw,244px)] sm:col-span-1 sm:order-2 sm:w-full", "p-[12px] pb-0 sm:p-[13px] sm:pb-0")}
        {polaroid(0, "col-span-1 w-full sm:order-1", "p-[10px] pb-0 sm:p-[11px] sm:pb-0")}
        {polaroid(2, "col-span-1 w-full sm:order-3", "p-[10px] pb-0 sm:p-[11px] sm:pb-0")}
      </div>
      <p className="mt-6 text-center font-serif text-[12.5px] italic tracking-[0.03em] text-ink/45">Zum Vergrößern antippen</p>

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
                        <img src={activePhoto.src} alt={activePhoto.caption} className="h-full w-full object-cover contrast-[0.98] brightness-[1.01]" />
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
