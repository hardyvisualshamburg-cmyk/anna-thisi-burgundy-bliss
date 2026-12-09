import { motion, type TargetAndTransition, type Transition } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import silkRibbonAsset from "@/assets/silk-ribbon.png.asset.json";

const OPEN_EASE = [0.22, 1, 0.36, 1] as const;
const silkRibbonSrc = silkRibbonAsset.url;

type SilkParts = { full: string; leftStrap: string; rightStrap: string; leftLoop: string; rightLoop: string; leftTail: string; rightTail: string; knot: string; cxPct: number; cyPct: number };
const silkPartsCache = new Map<string, Promise<SilkParts | null>>();

/** Remove export background and speckles, keeping the connected ribbon silhouette. */
function cleanRibbonCanvas(image: HTMLImageElement): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas");
  const width = image.naturalWidth, height = image.naturalHeight;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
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
        pixels[i + 3] = 0;
      }
    }
  }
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
    for (let pixel = 0; pixel < seen.length; pixel++) if (!seen[pixel]) pixels[pixel * 4 + 3] = 0;
  }
  context.putImageData(frame, 0, 0);
  return canvas;
}

/** Split the cleaned ribbon into same-size layers that animate the untie; null keeps the raw image. */
function buildSilkParts(clean: HTMLCanvasElement): SilkParts {
  const w = clean.width, h = clean.height, big = w + h;
  const data = clean.getContext("2d")?.getImageData(Math.round(w * 0.1), 0, 1, h).data ?? new Uint8ClampedArray();
  let bandTop = -1, bandBottom = -1;
  for (let y = 0; y < h; y++) if ((data[y * 4 + 3] ?? 0) > 80) { if (bandTop < 0) bandTop = y; bandBottom = y; }
  if (bandTop < 0) { bandTop = h * 0.45; bandBottom = h * 0.55; }
  const bandH = bandBottom - bandTop, cy = (bandTop + bandBottom) / 2, cx = w * 0.5;
  const layer = (paint: (c: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const c = canvas.getContext("2d");
    if (c) paint(c);
    return canvas.toDataURL("image/png");
  };
  /** Erase rectangles with a feathered edge. */
  const erase = (c: CanvasRenderingContext2D, feather: number, rects: [number, number, number, number][]) => {
    c.globalCompositeOperation = "destination-out";
    c.filter = `blur(${feather / 2}px)`;
    for (const r of rects) c.fillRect(...r);
    c.filter = "none";
    c.globalCompositeOperation = "source-over";
  };
  const strap = (left: boolean) => layer((c) => {
    const [sx0, sx1] = left ? [0.02 * w, 0.26 * w] : [0.74 * w, 0.98 * w];
    const [dx0, dx1] = left ? [0, cx + bandH * 0.15] : [cx - bandH * 0.15, w];
    const top = Math.max(0, bandTop - 4), height = Math.min(h, bandBottom + 4) - top;
    const span = dx1 - dx0;
    for (let x = Math.floor(dx0); x < Math.ceil(dx1); x++) {
      const position = Math.max(0, Math.min(1, (x - dx0) / span));
      const p = left ? position : 1 - position;
      const sag = Math.sin(p * Math.PI) * bandH * 0.38 + Math.pow(p, 1.7) * bandH * 0.52;
      c.drawImage(clean, sx0 + position * (sx1 - sx0), top, (sx1 - sx0) / span, height, x, top + sag, 1, height);
    }
    const tip = left ? dx1 : dx0, dir = left ? -1 : 1;
    c.globalCompositeOperation = "destination-out";
    c.filter = "blur(1px)";
    c.beginPath();
    // Feather the inner end at 38° along the sagged silk band.
    const tipTop = bandTop + bandH * 0.52 - 6;
    const tipBottom = bandBottom + bandH * 0.52 + 6;
    c.moveTo(tip, tipTop);
    c.lineTo(tip - dir * ((bandH + 12) / Math.tan(38 * Math.PI / 180)), tipBottom);
    c.lineTo(tip - dir * big, tipBottom);
    c.lineTo(tip - dir * big, tipTop);
    c.closePath();
    c.fill();
    c.filter = "none";
    c.globalCompositeOperation = "source-over";
  });
  const crop = (paintRects: [number, number, number, number][]) => layer((c) => { c.drawImage(clean, 0, 0); erase(c, 5, paintRects); });
  const loopY = bandTop + bandH * 0.38, tailY = bandBottom - bandH * 0.35;
  return {
    full: clean.toDataURL("image/png"),
    leftStrap: strap(true),
    rightStrap: strap(false),
    leftLoop: crop([[cx + bandH * 0.1, -big, big, 3 * big], [-big, loopY, 3 * big, big]]),
    rightLoop: crop([[-big, -big, big + cx - bandH * 0.1, 3 * big], [-big, loopY, 3 * big, big]]),
    leftTail: crop([[cx + bandH * 0.08, -big, big, 3 * big], [-big, -big, 3 * big, big + tailY]]),
    rightTail: crop([[-big, -big, big + cx - bandH * 0.08, 3 * big], [-big, -big, 3 * big, big + tailY]]),
    knot: layer((c) => {
      c.drawImage(clean, 0, 0);
      c.globalCompositeOperation = "destination-in";
      c.filter = "blur(2px)";
      c.beginPath();
      c.ellipse(cx, cy, bandH * 0.85, bandH * 0.82, 0, 0, Math.PI * 2);
      c.fill();
    }),
    cxPct: 50,
    cyPct: (cy / h) * 100,
  };
}

/** Decode, clean and split once per source, including replays, without delaying the DOM. */
function useSilkRibbonParts(src: string) {
  const [parts, setParts] = useState<SilkParts | null>(null);
  useEffect(() => {
    let active = true;
    let job = silkPartsCache.get(src);
    if (!job) {
      job = new Promise<SilkParts | null>((resolve) => {
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onerror = () => resolve(null);
        image.onload = () => {
          try {
            const clean = cleanRibbonCanvas(image);
            resolve(clean ? buildSilkParts(clean) : null);
          } catch { resolve(null); }
        };
        image.src = src;
      });
      silkPartsCache.set(src, job);
    }
    void job.then((result) => { if (active) setParts(result); });
    return () => { active = false; };
  }, [src]);
  return parts;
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
    --vellum-right-shadow: -2px 0 10px -4px color-mix(in srgb, var(--ink) 6%, transparent);
    --silk-shadow: color-mix(in srgb, var(--ink) 22%, transparent);
    --silk-mask-opaque: rgb(0 0 0);
    --silk-mask-left: linear-gradient(to right, var(--silk-mask-opaque) 0%, var(--silk-mask-opaque) 32%, transparent 45%);
    --silk-mask-right: linear-gradient(to left, var(--silk-mask-opaque) 0%, var(--silk-mask-opaque) 32%, transparent 45%);
  }
`;

/** Pre-mounted frosted vellum gatefold over a printed deckle-paper card. */
export function RibbonCard({ opening, open, onOpen, onDone }: { opening: boolean; open: boolean; onOpen: () => void; onDone: () => void }) {
  const revealed = opening || open;
  const parts = useSilkRibbonParts(silkRibbonSrc);
  const instant = open ? { duration: 0 } : null;
  const silkClass = `absolute inset-0 h-full w-full object-contain drop-shadow-[0_6px_9px_var(--silk-shadow)] ${parts ? "" : "mix-blend-multiply"}`;
  const origin = parts ? `${parts.cxPct}% ${parts.cyPct}%` : "50% 50%";
  const wing = (left: boolean) => (
    <motion.div
      data-vellum-wing={left ? "left" : "right"}
      aria-hidden
      className={`absolute inset-y-0 w-[51.5%] border-y border-card/55 backdrop-blur-[2.1px] [backface-visibility:hidden] [transform-style:preserve-3d] will-change-transform ${left
        ? "left-0 z-10 origin-left border-l border-r border-r-card/40 bg-[var(--vellum-left)] shadow-[var(--vellum-left-shadow)]"
        : "right-0 z-20 origin-right border-l border-r border-l-card/45 bg-[var(--vellum-right)] shadow-[var(--vellum-right-shadow)]"}`}
      initial={false}
      animate={revealed ? { rotateY: left ? -104 : 104, opacity: [1, 0.86, 0] } : { rotateY: 0, opacity: 1 }}
      transition={instant ?? (revealed ? { delay: left ? 0.5 : 0.46, duration: 1.15, ease: OPEN_EASE } : { duration: 0 })}
    >
      <div className="absolute inset-0 opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      <div className={`absolute inset-0 ${left ? "bg-[image:var(--vellum-light)]" : "bg-[image:var(--vellum-right-light)]"}`} />
    </motion.div>
  );
  const fadePrint = instant ?? (revealed ? { delay: 0.76, duration: 0.55 } : { duration: 0 });
  type PieceKey = "leftStrap" | "rightStrap" | "leftLoop" | "rightLoop" | "leftTail" | "rightTail" | "knot";
  const piece = (key: PieceKey, closed: TargetAndTransition, opened: TargetAndTransition, transition: Transition) => parts && (
    <motion.img key={key} data-silk={key} src={parts[key]} alt="" className={silkClass} style={{ transformOrigin: origin }}
      initial={false} animate={revealed ? opened : closed} transition={instant ?? (revealed ? transition : { duration: 0 })} />
  );
  const hiddenPiece = { opacity: 0, x: "0%", y: "0%", rotate: 0, scale: 1, scaleX: 1, scaleY: 1 };
  const loopEase = [0.4, 0, 0.2, 1] as const;
  useEffect(() => {
    if (!revealed) window.scrollTo({ top: 0 });
  }, [revealed]);

  return (
    <motion.div
      data-layer="cover"
      aria-hidden={open}
      inert={open}
      className="vellum-cover fixed inset-0 z-20 h-[100dvh] min-h-[100dvh] overflow-hidden bg-background will-change-transform"
      initial={{ opacity: 0 }}
      animate={{ opacity: revealed ? 0 : 1 }}
      transition={instant ?? (revealed ? { delay: 0.82, duration: 0.86, ease: OPEN_EASE } : { duration: 0.45 })}
      onAnimationComplete={() => { if (opening) onDone(); }}
      style={{ pointerEvents: open ? "none" : "auto" }}
    >
      <style>{VELLUM_MATERIAL}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--vellum-vignette)]" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6">
        <div className="relative aspect-[5/7] w-[min(86vw,20.5rem)] max-w-[calc((100dvh-9rem)*5/7)] [perspective:2400px]">
          <motion.div aria-hidden className="absolute -inset-x-3 -bottom-5 top-6 rounded-[50%] bg-[var(--vellum-shadow)] blur-2xl"
            initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadePrint} />
          <motion.div className="absolute inset-0 overflow-hidden rounded-[2px] bg-card will-change-transform"
            initial={false} animate={revealed ? { scale: 1.24, y: -22 } : { scale: 1, y: 0 }}
            transition={instant ?? (revealed ? { delay: 0.48, duration: 1.15, ease: OPEN_EASE } : { duration: 0 })}>
            <div aria-hidden className="absolute inset-0 opacity-30 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
            <div aria-hidden className="absolute inset-0 bg-[image:var(--vellum-wash)]" />
            <motion.div aria-hidden className="absolute inset-0 shadow-[0_18px_42px_-16px_var(--vellum-card-shadow)]" initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadePrint} />
            <motion.div initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadePrint} className="absolute inset-0">
              <div aria-hidden className="pointer-events-none absolute inset-[12px] border border-taupe/45 shadow-[inset_0_1px_0_var(--vellum-highlight)]" />
              <div className="absolute inset-x-0 top-[9%] flex flex-col items-center px-6 text-center">
                <p className="font-serif text-[12.5px] italic tracking-[0.06em] text-ink/75">Wir haben uns verlobt</p>
                <div className="mt-2.5 flex flex-col items-center font-script leading-[1.02] text-ink">
                  <span className="text-[2.45rem] sm:text-[2.7rem]">Anna-Lena</span>
                  <span className="my-0.5 font-serif text-[1.05rem] italic text-ink/70">&amp;</span>
                  <span className="text-[2.45rem] sm:text-[2.7rem]">Matthias</span>
                </div>
              </div>
              <div className="absolute inset-x-0 bottom-[10%] flex flex-col items-center px-6 text-center">
                <p className="font-serif text-[15.5px] italic tracking-[0.04em] text-ink/85">25. Juni 2027</p>
                <p className="mt-1 font-sans text-[9.5px] uppercase tracking-[0.34em] text-ink/55">Nandlstadt</p>
              </div>
            </motion.div>
          </motion.div>
          {wing(true)}
          {wing(false)}
          <div data-silk-clip aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[2px]">
            <div className="absolute inset-x-[-2%] top-[55%] aspect-[16/9] w-[104%] -translate-y-1/2">
              <motion.img data-silk="full" src={parts?.full ?? silkRibbonSrc} alt="" loading="eager" fetchPriority="high" className={silkClass}
                initial={false}
                animate={revealed ? { opacity: parts ? 0 : [1, 0.9, 0], scale: 1 } : { opacity: 1, scale: [1, 1.006, 1] }}
                transition={instant ?? (revealed ? { duration: parts ? 0.16 : 0.6 } : { duration: 8, repeat: Infinity, ease: "easeInOut" })} />
              {piece("leftStrap", hiddenPiece, { opacity: [1, 0.95, 0], x: ["0%", "-104%"], y: ["0%", "5.5%"], rotate: [0, -3.5] },
                { delay: 0.22, duration: 0.96, ease: [0.32, 0.02, 0.16, 1] })}
              {piece("rightStrap", hiddenPiece, { opacity: [1, 0.95, 0], x: ["0%", "104%"], y: ["0%", "5.5%"], rotate: [0, 3.5] },
                { delay: 0.22, duration: 0.96, ease: [0.32, 0.02, 0.16, 1] })}
              {piece("leftTail", hiddenPiece, { opacity: [1, 0.8, 0], rotate: 26, scaleY: [1, 0.55], x: "-5%" }, { delay: 0.03, duration: 0.5, ease: loopEase })}
              {piece("rightTail", hiddenPiece, { opacity: [1, 0.8, 0], rotate: -26, scaleY: [1, 0.55], x: "5%" }, { delay: 0.08, duration: 0.52, ease: loopEase })}
              {piece("leftLoop", hiddenPiece, { opacity: [1, 0.85, 0], scale: [1, 0.65, 0.08], rotate: 14 }, { delay: 0.02, duration: 0.5, ease: loopEase })}
              {piece("rightLoop", hiddenPiece, { opacity: [1, 0.85, 0], scale: [1, 0.65, 0.08], rotate: -14 }, { delay: 0.07, duration: 0.52, ease: loopEase })}
              {piece("knot", hiddenPiece, { opacity: [1, 0.95, 0], scaleX: [1, 0.86, 1.2], scaleY: [1, 0.9, 0.45] }, { duration: 0.52 })}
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
