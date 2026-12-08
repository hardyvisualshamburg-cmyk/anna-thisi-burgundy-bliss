import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import ringPhoto from "@/assets/story-ring.jpg";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";

const PHOTOS = [
  { src: ringPhoto, caption: "Sie hat Ja gesagt", alt: "Zwei Verlobungsringe vor zartem Blumenschmuck" },
  { src: pubPhoto.url, caption: "Matthias in seinem Element", alt: "Matthias beim geselligen Anstoßen" },
  { src: selfiePhoto.url, caption: "Ganz der Romantiker", alt: "Matthias in einem humorvollen Moment" },
];

const PAPER_EASE = [0.22, 1, 0.36, 1] as const;
const RESTING = [
  { x: 0, y: 0, rotate: 0, scale: 1 },
  { x: 0, y: 2, rotate: 2.5, scale: 0.99 },
  { x: 0, y: 3, rotate: -2, scale: 0.98 },
];

export function PhotoStack() {
  const reduceMotion = useReducedMotion();
  const [order, setOrder] = useState([0, 1, 2]);
  const [moving, setMoving] = useState<number | null>(null);

  const nextPhoto = () => {
    if (moving !== null) return;
    setMoving(order[0] ?? null);
    setOrder((current) => {
      const first = current[0];
      return first === undefined ? current : [...current.slice(1), first];
    });
  };

  return (
    <div className="mt-14 flex w-full max-w-[240px] flex-col items-center">
      <div className="relative aspect-[240/330] w-full">
        {PHOTOS.map((photo, index) => {
          const position = order.indexOf(index);
          const resting = RESTING[position] ?? { x: 0, y: 3, rotate: -2, scale: 0.98 };
          const isMoving = moving === index;
          const isTop = position === 0;
          return (
            <motion.figure
              key={photo.caption}
              data-photo-card={index}
              data-position={position}
              className="absolute inset-0 flex flex-col border border-taupe/60 bg-card p-[6px]"
              initial={false}
              animate={
                isMoving
                  ? {
                      x: [0, 76, 0],
                      y: [0, 8, resting.y],
                      rotate: [0, 5, resting.rotate],
                      scale: [1, 1.02, resting.scale],
                    }
                  : resting
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : isMoving
                    ? { duration: 0.8, ease: PAPER_EASE, times: [0, 0.55, 1] }
                    : { duration: 0.65, ease: PAPER_EASE }
              }
              style={{ zIndex: PHOTOS.length - position }}
              onAnimationComplete={() => {
                if (isMoving) setMoving(null);
              }}
            >
              <div className="relative w-full flex-1 overflow-hidden bg-card">
                <img
                  src={photo.src}
                  alt={isTop ? photo.alt : ""}
                  width={226}
                  height={283}
                  loading="eager"
                  draggable={false}
                  className="h-full w-full object-cover saturate-[0.85] transition-opacity duration-300"
                  style={{ opacity: isTop ? 1 : 0 }}
                />
              </div>
              <figcaption
                className="pt-3 pb-1 font-serif text-[15px] italic text-ink/65 transition-opacity duration-300"
                style={{ opacity: isTop ? 1 : 0 }}
              >
                {photo.caption}
              </figcaption>
            </motion.figure>
          );
        })}
        <button
          type="button"
          className="absolute inset-0 z-10 cursor-pointer rounded-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-taupe"
          aria-label="Fotos durchblättern – nächstes Foto anzeigen"
          onClick={nextPhoto}
          disabled={moving !== null}
        />
      </div>
      <p className="mt-5 text-center font-sans text-[10px] uppercase tracking-[0.3em] text-teal/80">
        Fotos durchblättern
      </p>
    </div>
  );
}
