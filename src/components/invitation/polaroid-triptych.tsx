import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import stripPhoto from "@/assets/photo_strip.jpg.asset.json";

export const PHOTO = { src: stripPhoto.url, caption: "Sie hat Ja gesagt", alt: "Fotostreifen: Anna-Lena und Matthias lachend, ihre Hand mit dem Verlobungsring, ein verliebter Blick" };

/** One photo-booth strip, framed as a quiet baryta print with an accessible zoom view. */
export function PolaroidTriptych() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();
  const transition = { duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section className="polaroid-atelier flex w-full flex-col items-center" aria-label="Unsere Geschichte">
      <style>{`
        .polaroid-atelier, .polaroid-viewer {
          --emulsion-shadow: inset 0 1px 2px color-mix(in srgb, var(--ink) 14%, transparent);
          --viewer-backdrop: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <figure className="group relative w-[min(62vw,240px)] rounded-none border border-taupe/45 bg-[#fbf9f4] p-[10px] pb-0 shadow-[0_22px_40px_-22px_rgb(43_62_70/0.32),0_3px_8px_-4px_rgb(43_62_70/0.12)] transition-transform duration-500 hover:-translate-y-1 sm:w-[260px]">
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        <span aria-hidden className="pointer-events-none absolute inset-[4px] border border-taupe/30" />
        <div className="relative aspect-[1/2] w-full overflow-hidden bg-background">
          <img src={PHOTO.src} alt={PHOTO.alt} width={887} height={1774} loading="eager" fetchPriority="high" draggable={false} className="h-full w-full object-cover" />
          <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[var(--emulsion-shadow)]" />
        </div>
        <div className="relative flex h-[50px] items-center justify-center">
          <figcaption className="font-serif text-[14.5px] italic text-ink/80">{PHOTO.caption}</figcaption>
        </div>
        <Button variant="ghost" aria-label="Foto vergrößern" onClick={e => { opener.current = e.currentTarget; setOpen(true); }} className="absolute inset-0 z-30 h-full w-full cursor-pointer rounded-none p-0 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ink/60" />
      </figure>
      <p className="mt-5 text-center font-serif text-[12.5px] italic text-ink/45">Zum Vergrößern antippen</p>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal forceMount>
          <AnimatePresence>
            {open && (
              <Dialog.Content asChild forceMount aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus(); }}>
                <motion.div className="polaroid-viewer fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--viewer-backdrop)] p-6 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}
                  onClick={event => { if (event.target === event.currentTarget) setOpen(false); }}>
                  <motion.div className="my-auto flex w-[min(80vw,46svh,380px)] flex-col items-center" initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 8 }} transition={transition}>
                    <figure className="relative w-full rounded-none border border-taupe/60 bg-card p-3 pb-4 shadow-2xl">
                      <Dialog.Title className="sr-only">{PHOTO.caption}</Dialog.Title>
                      <div className="relative z-10 mb-2 flex justify-end">
                        <Dialog.Close asChild><Button variant="link" className="h-auto p-0 font-serif text-[12.5px] italic text-ink/55 hover:text-ink">Schließen</Button></Dialog.Close>
                      </div>
                      <img src={PHOTO.src} alt={PHOTO.alt} className="block aspect-[1/2] w-full object-cover" />
                      <figcaption className="mt-3 text-center font-serif text-[18px] italic text-ink/85">{PHOTO.caption}</figcaption>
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
