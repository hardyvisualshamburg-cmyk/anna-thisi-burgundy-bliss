import { useLayoutEffect, useRef, useState } from "react";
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

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [mobileIdx, setMobileIdx] = useState(1);
  useLayoutEffect(() => {
    const el = trackRef.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  const cards = () => Array.from(trackRef.current?.children ?? []) as HTMLElement[];
  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = 0, dist = Infinity;
    cards().forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center); if (d < dist) { dist = d; best = i; } });
    setMobileIdx(best);
  };
  const centerCard = (idx: number) => {
    const el = trackRef.current; const c = cards()[idx];
    if (el && c) el.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - el.clientWidth / 2, behavior: reduced ? "auto" : "smooth" });
  };
  const open = (index: number, target: HTMLButtonElement) => { opener.current = target; setActiveIndex(index); };

  function polaroid(index: number, placement: string, onPick: (target: HTMLButtonElement) => void, label: string) {
    const photo = PHOTOS[index];
    if (!photo) return null;
    return (
      <figure key={index} className={`group relative flex cursor-pointer flex-col rounded-none border border-taupe/45 bg-[#fbf9f4] p-[11px] pb-0 ${placement}`}>
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-background">
          <img src={photo.src} alt={photo.caption} width={768} height={960} loading="eager" fetchPriority="high" draggable={false} className="h-full w-full object-cover contrast-[0.98] brightness-[1.01]" />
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
      <div className="-mx-6 mt-12 w-[calc(100%+3rem)] sm:hidden">
        <div ref={trackRef} onScroll={onScroll} className="flex items-center gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth px-[calc(50%-min(34vw,134px))] py-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {PHOTOS.map((photo, idx) => polaroid(idx,
            `w-[min(68vw,268px)] shrink-0 snap-center transition-all duration-300 ease-out ${idx === mobileIdx ? "scale-100 opacity-100 shadow-[0_18px_36px_-16px_rgb(20_30_45/0.26)]" : "scale-[0.93] opacity-75 shadow-[0_10px_20px_-14px_rgb(20_30_45/0.14)]"}`,
            target => (idx === mobileIdx ? open(idx, target) : centerCard(idx)),
            idx === mobileIdx ? `${photo.caption} – Foto vergrößern` : `${photo.caption} – Foto anzeigen`))}
        </div>
        <div className="mt-2 flex items-center justify-center gap-2.5">
          {PHOTOS.map((photo, idx) => (
            <button key={idx} type="button" aria-label={`Foto ${idx + 1}: ${photo.caption}`} aria-current={idx === mobileIdx} onClick={() => centerCard(idx)} className="flex h-6 cursor-pointer items-center">
              <span className={idx === mobileIdx ? "h-[1.5px] w-7 bg-ink transition-all duration-300" : "h-[1.5px] w-2.5 bg-taupe/60 transition-all duration-300"} />
            </button>
          ))}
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
