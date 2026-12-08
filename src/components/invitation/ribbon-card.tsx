import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import silkRibbonAsset from "@/assets/silk-ribbon.png.asset.json";

const OPEN_EASE = [0.22, 1, 0.36, 1] as const;
const silkRibbonSrc = silkRibbonAsset.url;
const cleanRibbons = new Map<string, Promise<string>>();

/** Decode and clean once per source, including replays, without delaying the DOM. */
function useCleanSilkRibbon(src: string) {
  const [cleanSrc, setCleanSrc] = useState(src);
  useEffect(() => {
    let active = true;
    let clean = cleanRibbons.get(src);
    if (!clean) {
      clean = new Promise<string>((resolve) => {
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onerror = () => resolve(src);
        image.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            const width = image.naturalWidth, height = image.naturalHeight;
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext("2d", { willReadFrequently: true });
            if (!context) { resolve(src); return; }
            context.drawImage(image, 0, 0);
            const frame = context.getImageData(0, 0, width, height);
            const pixels = frame.data;
            const whiteBackground = (pixels[(2 * width + 2) * 4 + 3] ?? 0) > 10;
            for (let y = 0; y < height; y++) {
              for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                if (x > width * 0.78 && y > height * 0.62) { pixels[i + 3] = 0; continue; }
                const r = pixels[i] ?? 0, g = pixels[i + 1] ?? 0, b = pixels[i + 2] ?? 0;
                const minimum = Math.min(r, g, b);
                if (whiteBackground) {
                  const alpha = Math.max(0, Math.min(1, (244 - minimum) / 99));
                  pixels[i + 3] = Math.round(alpha * 255);
                  if (alpha > 0 && alpha < 1) {
                    pixels[i] = Math.max(0, Math.min(255, (r - 255 * (1 - alpha)) / alpha));
                    pixels[i + 1] = Math.max(0, Math.min(255, (g - 255 * (1 - alpha)) / alpha));
                    pixels[i + 2] = Math.max(0, Math.min(255, (b - 255 * (1 - alpha)) / alpha));
                  }
                } else if (minimum > 100 && Math.max(r, g, b) - minimum < 18) {
                  // The supplied transparent PNG also has neutral checkerboard flecks.
                  pixels[i + 3] = 0;
                }
              }
            }
            // Retain the connected ribbon silhouette, not isolated export speckles.
            const seed = Math.floor(height * 0.49) * width + Math.floor(width * 0.5);
            if ((pixels[seed * 4 + 3] ?? 0) > 0) {
              const seen = new Uint8Array(width * height);
              const queue = new Uint32Array(width * height);
              let read = 0, write = 1;
              queue[0] = seed;
              seen[seed] = 1;
              while (read < write) {
                const pixel = queue[read++];
                if (pixel === undefined) continue;
                const x = pixel % width;
                for (const neighbor of [x > 0 ? pixel - 1 : -1, x < width - 1 ? pixel + 1 : -1, pixel - width, pixel + width]) {
                  if (neighbor < 0 || neighbor >= seen.length || seen[neighbor] || !(pixels[neighbor * 4 + 3] ?? 0)) continue;
                  seen[neighbor] = 1;
                  queue[write++] = neighbor;
                }
              }
              for (let pixel = 0; pixel < seen.length; pixel++) {
                if (!seen[pixel]) pixels[pixel * 4 + 3] = 0;
              }
            }
            context.putImageData(frame, 0, 0);
            resolve(canvas.toDataURL("image/png"));
          } catch { resolve(src); }
        };
        image.src = src;
      });
      cleanRibbons.set(src, clean);
    }
    void clean.then((url) => { if (active) setCleanSrc(url); });
    return () => { active = false; };
  }, [src]);
  return cleanSrc;
}

// Cover-only material roles reuse the global stationery palette.
const VELLUM_MATERIAL = `
  .vellum-cover {
    --vellum-shadow: color-mix(in srgb, var(--ink) 22%, transparent);
    --vellum-card-shadow: color-mix(in srgb, var(--ink) 26%, transparent);
    --vellum-highlight: color-mix(in srgb, var(--card) 75%, transparent);
    --vellum-left: color-mix(in srgb, var(--card) 58%, transparent);
    --vellum-right: color-mix(in srgb, var(--card) 62%, transparent);
    --vellum-wash: radial-gradient(ellipse 68% 38% at 36% 30%, color-mix(in srgb, var(--wash-blue) 17%, transparent), transparent 72%), radial-gradient(ellipse 62% 36% at 66% 42%, color-mix(in srgb, var(--wash-olive) 14%, transparent), transparent 72%), radial-gradient(ellipse 75% 45% at 50% 50%, color-mix(in srgb, var(--wash-taupe) 15%, transparent), transparent 78%);
    --vellum-vignette: radial-gradient(ellipse at 50% 45%, transparent 55%, color-mix(in srgb, var(--taupe) 18%, transparent));
    --vellum-light: linear-gradient(135deg, color-mix(in srgb, var(--card) 35%, transparent), transparent, color-mix(in srgb, var(--wash-taupe) 12%, transparent));
    --vellum-right-light: linear-gradient(225deg, color-mix(in srgb, var(--card) 40%, transparent), transparent, color-mix(in srgb, var(--wash-taupe) 12%, transparent));
    --vellum-left-shadow: 2px 0 10px -3px color-mix(in srgb, var(--ink) 8%, transparent);
    --vellum-right-shadow: -5px 0 15px -4px color-mix(in srgb, var(--ink) 14%, transparent);
    --silk-shadow: color-mix(in srgb, var(--ink) 22%, transparent);
    --silk-mask-opaque: rgb(0 0 0);
    --silk-mask-left: linear-gradient(to right, var(--silk-mask-opaque) 0%, var(--silk-mask-opaque) 32%, transparent 45%);
    --silk-mask-right: linear-gradient(to left, var(--silk-mask-opaque) 0%, var(--silk-mask-opaque) 32%, transparent 45%);
  }
`;

/** Pre-mounted frosted vellum gatefold over a printed deckle-paper card. */
export function RibbonCard({ opening, open, onOpen, onDone }: { opening: boolean; open: boolean; onOpen: () => void; onDone: () => void }) {
  const revealed = opening || open;
  const cleanSilkRibbonSrc = useCleanSilkRibbon(silkRibbonSrc);
  const silkClass = `h-full w-full object-contain drop-shadow-[0_6px_9px_var(--silk-shadow)] ${cleanSilkRibbonSrc === silkRibbonSrc ? "mix-blend-multiply" : ""}`;
  const wing = (left: boolean) => (
    <motion.div
      data-vellum-wing={left ? "left" : "right"}
      aria-hidden
      className={`absolute inset-y-0 w-[51.5%] border-y border-card/55 backdrop-blur-[2.1px] [backface-visibility:hidden] [transform-style:preserve-3d] will-change-transform ${left
        ? "left-0 z-10 origin-left border-l border-r border-r-card/40 bg-[var(--vellum-left)] shadow-[var(--vellum-left-shadow)]"
        : "right-0 z-20 origin-right border-l border-r border-l-card/85 bg-[var(--vellum-right)] shadow-[var(--vellum-right-shadow)]"}`}
      initial={false}
      animate={revealed ? { rotateY: left ? -124 : 124, opacity: [1, 0.92, 0] } : { rotateY: 0, opacity: 1 }}
      transition={open ? { duration: 0 } : { delay: revealed ? (left ? 0.64 : 0.48) : 0, duration: 1.28, ease: OPEN_EASE }}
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
      transition={open ? { duration: 0 } : { delay: revealed ? 1.85 : 0, duration: 0.6 }}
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
            transition={open ? { duration: 0 } : { delay: revealed ? 1.4 : 0, duration: 0.65 }} />
          <motion.div className="absolute inset-0 overflow-hidden rounded-[2px] bg-card shadow-[0_18px_42px_-16px_var(--vellum-card-shadow)] will-change-transform"
            initial={false} animate={{ scale: revealed ? 1.025 : 1 }}
            transition={open ? { duration: 0 } : { delay: revealed ? 0.5 : 0, duration: 1.4, ease: OPEN_EASE }}>
            <div aria-hidden className="absolute inset-0 opacity-30 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
            <div aria-hidden className="absolute inset-0 bg-[image:var(--vellum-wash)]" />
            <div aria-hidden className="pointer-events-none absolute inset-[12px] border border-taupe/45 shadow-[inset_0_1px_0_var(--vellum-highlight)]" />
            <div className="absolute inset-x-0 top-[9%] flex flex-col items-center px-6 text-center">
              <p className="font-serif text-[12.5px] italic tracking-[0.06em] text-teal">Wir haben uns verlobt</p>
              <div className="mt-2.5 flex flex-col items-center font-script leading-[1.02] text-ink">
                <span className="text-[2.45rem] sm:text-[2.7rem]">Anna-Lena</span>
                <span className="my-0.5 font-serif text-[1.05rem] italic text-sage">&amp;</span>
                <span className="text-[2.45rem] sm:text-[2.7rem]">Matthias</span>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-[10%] flex flex-col items-center px-6 text-center">
              <p className="font-serif text-[15.5px] italic tracking-[0.04em] text-ink/85">25. Juni 2027</p>
              <p className="mt-1 font-sans text-[9.5px] uppercase tracking-[0.34em] text-ink/55">Nandlstadt</p>
            </div>
          </motion.div>
          {wing(true)}
          {wing(false)}
          <div data-silk-clip aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[2px]">
            <div className="absolute inset-x-[-2%] top-[55%] aspect-[16/9] w-[104%] -translate-y-1/2">
              <motion.img data-silk="bow" src={cleanSilkRibbonSrc} alt="" loading="eager" fetchPriority="high" className={silkClass}
                initial={false}
                animate={revealed ? { scale: 1, scaleX: [1, 1.045, 1.09], scaleY: [1, 0.93, 0.85], opacity: [1, 0.92, 0] } : { scale: [1, 1.006, 1], scaleX: 1, scaleY: 1, opacity: 1 }}
                transition={open ? { duration: 0 } : revealed ? { duration: 0.46, ease: [0.4, 0, 0.2, 1] } : { duration: 8, repeat: Infinity, ease: "easeInOut" }} />
              {[true, false].map((left) => (
                <motion.img key={left ? "left" : "right"} data-silk={left ? "left" : "right"} src={cleanSilkRibbonSrc} alt="" loading="eager"
                  className={`absolute inset-0 ${silkClass}`}
                  style={{ WebkitMaskImage: left ? "var(--silk-mask-left)" : "var(--silk-mask-right)", maskImage: left ? "var(--silk-mask-left)" : "var(--silk-mask-right)" }}
                  initial={false}
                  animate={revealed ? { x: ["0%", left ? "-46%" : "46%"], opacity: [0, 1, 0.85, 0] } : { x: "0%", opacity: 0 }}
                  transition={open ? { duration: 0 } : revealed ? { delay: 0.12, duration: 0.72, ease: [0.32, 0, 0.2, 1], opacity: { times: [0, 0.12, 0.65, 1] } } : { duration: 0 }} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <motion.p className="pointer-events-none absolute inset-x-0 bottom-9 pb-[env(safe-area-inset-bottom)] text-center font-serif text-[14px] italic tracking-[0.04em] text-ink/65"
        initial={false} animate={{ opacity: revealed ? 0 : [0.45, 0.85, 0.45] }}
        transition={revealed ? { duration: open ? 0 : 0.25 } : { duration: 3.5, repeat: Infinity, ease: "easeInOut" }}>
        Zum Öffnen berühren
      </motion.p>
      <Button type="button" variant="ghost" aria-label="Einladung öffnen" disabled={revealed} onClick={onOpen}
        className="absolute inset-0 z-30 h-full w-full cursor-pointer touch-manipulation rounded-none border-0 bg-transparent p-0 hover:bg-transparent focus-visible:ring-inset" />
    </motion.div>
  );
}
