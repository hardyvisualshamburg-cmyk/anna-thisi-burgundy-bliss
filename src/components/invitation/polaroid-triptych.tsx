import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import selfiePhoto from "@/assets/coast_selfie.jpg.asset.json";
import ringPhoto from "@/assets/ring_coast.jpg.asset.json";
import placePhoto from "@/assets/proposal_place.jpg.asset.json";

/** Single photo inventory: the gallery, the viewer count and the route preloads all read from it. */
export const PHOTOS = [
  { src: placePhoto.url, caption: "Hier hat er gefragt", position: "20% 50%", alt: "Felsküste mit Leuchtturm, der Ort des Antrags" },
  { src: selfiePhoto.url, caption: "Sie hat Ja gesagt", position: "0% 45%", alt: "Anna-Lena und Matthias lachend am Meer, sie zeigt ihren Verlobungsring" },
  { src: ringPhoto.url, caption: "Für immer du", position: "50% 55%", alt: "Anna-Lenas Hand mit dem Verlobungsring, im Hintergrund kommt Matthias den Hügel herunter" },
];

/** Three upright fine-art prints side by side, with an accessible zoom view. */
export function PolaroidTriptych() {
  const [active, setActive] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();
  const transition = { duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const };
  const photo = active === null ? null : PHOTOS[active];
  const browse = (d: number) => setActive(i => i === null ? null : (i + d + PHOTOS.length) % PHOTOS.length);

  return (
    <section className="polaroid-atelier flex w-full flex-col items-center" aria-label="Unsere Geschichte">
      <style>{`
        .polaroid-atelier, .polaroid-viewer {
          --emulsion-shadow: inset 0 1px 2px color-mix(in srgb, var(--ink) 14%, transparent);
          --viewer-backdrop: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <div className="grid w-full max-w-[23rem] grid-cols-3 gap-2 sm:max-w-[44rem] sm:gap-6">
        {PHOTOS.map((p, i) => (
          <figure key={p.src} className="group relative rounded-none border border-taupe/45 bg-[#fbf9f4] p-[5px] pb-0 shadow-[0_18px_34px_-20px_rgb(43_62_70/0.32),0_3px_8px_-4px_rgb(43_62_70/0.12)] transition-transform duration-500 hover:-translate-y-1 sm:p-[10px] sm:pb-0">
            <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
            <span aria-hidden className="pointer-events-none absolute inset-[3px] border border-taupe/30" />
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-background">
              <img src={p.src} alt={p.alt} style={{ objectPosition: p.position }} width={800} height={1000} loading="eager" fetchPriority="high" draggable={false} className="h-full w-full object-cover" />
              <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[var(--emulsion-shadow)]" />
            </div>
            <div className="relative flex h-[34px] items-center justify-center px-0.5 sm:h-[50px]">
              <figcaption className="whitespace-nowrap font-serif text-[11px] italic text-ink/80 sm:text-[14.5px]">{p.caption}</figcaption>
            </div>
            <Button variant="ghost" aria-label={`${p.caption} – Foto vergrößern`} onClick={e => { opener.current = e.currentTarget; setActive(i); }} className="absolute inset-0 z-30 h-full w-full cursor-pointer rounded-none p-0 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ink/60" />
          </figure>
        ))}
      </div>
      <p className="mt-5 text-center font-serif text-[12.5px] italic text-ink/45">Zum Vergrößern antippen</p>

      <Dialog.Root open={active !== null} onOpenChange={o => { if (!o) setActive(null); }}>
        <Dialog.Portal forceMount>
          <AnimatePresence>
            {photo && active !== null && (
              <Dialog.Content asChild forceMount aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus(); }}
                onKeyDown={e => { if (e.key === "ArrowLeft") browse(-1); if (e.key === "ArrowRight") browse(1); }}>
                <motion.div className="polaroid-viewer fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--viewer-backdrop)] p-6 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}
                  onClick={event => { if (event.target === event.currentTarget) setActive(null); }}>
                  <motion.div className="my-auto flex w-[min(86vw,60svh,400px)] flex-col items-center" initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 8 }} transition={transition}>
                    <figure className="relative w-full rounded-none border border-taupe/60 bg-card p-3 pb-4 shadow-2xl">
                      <Dialog.Title className="sr-only">{photo.caption}</Dialog.Title>
                      <div className="relative z-10 mb-2 flex justify-end">
                        <Dialog.Close asChild><Button variant="link" className="h-auto p-0 font-serif text-[12.5px] italic text-ink/55 hover:text-ink">Schließen</Button></Dialog.Close>
                      </div>
                      <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.position }} className="block aspect-[4/5] w-full object-cover" />
                      <figcaption className="mt-3 text-center font-serif text-[18px] italic text-ink/85">{photo.caption}</figcaption>
                      <div className="mt-3 flex items-center justify-center gap-5 font-serif text-[13px] italic text-ink/60">
                        <Button variant="link" onClick={() => browse(-1)} className="h-auto p-0 font-serif italic text-ink/60 hover:text-ink">Zurück</Button>
                        <span className="lining-nums tabular-nums">{active + 1} / {PHOTOS.length}</span>
                        <Button variant="link" onClick={() => browse(1)} className="h-auto p-0 font-serif italic text-ink/60 hover:text-ink">Weiter</Button>
                      </div>
                    </figure>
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
