import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Photo = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  rotation: string;
  mobileRotation: string;
  prominent?: boolean;
};

const PHOTOS: readonly Photo[] = [
  {
    id: "matthias_kneipe",
    src: "/story-matthias.jpg", // oder deine exakte Quelle
    alt: "Matthias in seinem Element",
    caption: "Matthias in seinem Element",
    rotation: "-2.8deg",
    mobileRotation: "-2.2deg",
  },
  {
    id: "ring",
    src: "/story-ring.jpg",
    alt: "Sie hat Ja gesagt",
    caption: "Sie hat Ja gesagt",
    rotation: "0.5deg",
    mobileRotation: "1deg",
    prominent: true,
  },
  {
    id: "matthias_selfie",
    src: "/story-selfie.jpg",
    alt: "Ganz der Romantiker",
    caption: "Ganz der Romantiker",
    rotation: "2.4deg",
    mobileRotation: "2.6deg",
  },
];

export function PolaroidTriptych() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev !== null ? (prev - 1 + PHOTOS.length) % PHOTOS.length : null));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev !== null ? (prev + 1) % PHOTOS.length : null));
  };

  const active = activeIdx !== null ? PHOTOS[activeIdx] : undefined;

  return (
    <div className="relative mx-auto w-full max-w-2xl px-4 mt-12 sm:mt-16">
      {/* Handwerklich arrangiertes Triptychon */}
      <div className="relative flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-4 sm:px-6">
        {PHOTOS.map((photo, idx) => (
          <motion.button
            key={photo.id}
            onClick={() => setActiveIdx(idx)}
            className={`group relative flex flex-col bg-[#fcfaf5] p-3 pb-5 transition-shadow duration-300 hover:shadow-xl focus:outline-hidden
              ${photo.prominent ? "z-20 w-[min(82vw,220px)] sm:w-[210px] sm:-translate-y-1" : "z-10 w-[min(72vw,185px)] sm:w-[178px]"}
              border border-taupe/20 shadow-[0_12px_28px_-12px_rgba(20,30,45,0.18)]
            `}
            style={{
              transform: `rotate(${photo.rotation})`,
              transformOrigin: "center center",
            }}
            whileHover={{ scale: 1.02, rotate: "0deg", zIndex: 30 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
          >
            {/* Handgeschöpfte Ecken (Photo Corners) */}
            <div className="pointer-events-none absolute -top-1 -left-1 h-3 w-3 border-t border-l border-taupe/40 rotate-45" />
            <div className="pointer-events-none absolute -top-1 -right-1 h-3 w-3 border-t border-r border-taupe/40 -rotate-45" />

            {/* Bildfenster mit weicher Papier-Kante */}
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4eee4] shadow-inner">
              <img
                src={photo.src}
                alt={photo.alt}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-0 border border-black/5 mix-blend-multiply" />
            </div>

            {/* Feder-Handschrift Caption */}
            <figcaption className="mt-3.5 text-center font-script text-[1.35rem] leading-none text-ink/80 tracking-wide">
              {photo.caption}
            </figcaption>
          </motion.button>
        ))}
      </div>

      <p className="mt-6 text-center font-serif text-[12px] italic text-ink/40 tracking-wider">
        Zum Vergrößern antippen
      </p>

      {/* Edles Fine-Art Lightbox Modal */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIdx(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[rgba(20,28,40,0.72)] p-4 backdrop-blur-xs cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.94, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 15 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[min(90vw,440px)] bg-[#fcfaf5] p-4 pb-7 shadow-2xl border border-taupe/20 cursor-default"
            >
              <button
                onClick={() => setActiveIdx(null)}
                className="absolute -top-11 right-0 font-sans text-[11px] uppercase tracking-[0.25em] text-cream/70 hover:text-cream"
              >
                Schließen ×
              </button>

              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4eee4]">
                <img src={active.src} alt={active.alt} className="h-full w-full object-cover" />
              </div>

              <div className="mt-5 text-center">
                <p className="font-script text-[1.85rem] leading-none text-ink/85">{active.caption}</p>
              </div>

              {/* Navigation */}
              <div className="mt-5 flex items-center justify-between border-t border-taupe/20 pt-4 px-2">
                <button
                  onClick={handlePrev}
                  className="font-serif text-[12px] italic text-ink/60 hover:text-ink transition-colors"
                >
                  ← Zurück
                </button>
                <span className="font-serif text-[11px] text-ink/40 tabular-nums">
                  {(activeIdx ?? 0) + 1} / {PHOTOS.length}
                </span>
                <button
                  onClick={handleNext}
                  className="font-serif text-[12px] italic text-ink/60 hover:text-ink transition-colors"
                >
                  Weiter →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
