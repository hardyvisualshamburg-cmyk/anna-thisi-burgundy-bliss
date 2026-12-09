import { motion, type TargetAndTransition, type Transition } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import silkRibbonAsset from "@/assets/silk-ribbon.png.asset.json";

const SILK_EASE = [0.42, 0, 0.2, 1] as const;
const WING_EASE = [0.45, 0.03, 0.2, 1] as const;
const silkRibbonSrc = silkRibbonAsset.url;

type SilkParts = { full: string; leftStrap: string; rightStrap: string; leftLoop: string; rightLoop: string; leftTail: string; rightTail: string; knot: string; cxPct: number; cyPct: number };
const silkPartsCache = new Map<string, Promise<SilkParts | null>>();

/** Remove export background and speckles, keeping the connected ribbon silhouette. */
function cleanRibbonCanvas(image: HTMLImageElement): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas");
  // Cap the working size: full-resolution copies exhausted memory on Android phones.
  const limit = Math.min(1000, Math.max(560, Math.round(window.innerWidth * Math.min(2, window.devicePixelRatio || 1))));
  const scale = Math.min(1, limit / image.naturalWidth);
  const width = Math.max(4, Math.round(image.naturalWidth * scale)), height = Math.max(4, Math.round(image.naturalHeight * scale));
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, width, height);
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
  // Retint the navy silk to the palette blue #567D8C, keeping its folds and sheen.
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const shade = ((pixels[i] ?? 0) + (pixels[i + 1] ?? 0) + (pixels[i + 2] ?? 0)) / 3 / 54;
    pixels[i] = Math.min(255, 0x56 * shade);
    pixels[i + 1] = Math.min(255, 0x7d * shade);
    pixels[i + 2] = Math.min(255, 0x8c * shade);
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
  const mask = (paint: (c: CanvasRenderingContext2D) => void, feather = 2) => layer((c) => {
    c.drawImage(clean, 0, 0);
    c.globalCompositeOperation = "destination-in";
    c.filter = `blur(${feather}px)`;
    paint(c);
  });
  /** Straight band at its original height, 0px offset from `full`, with a 40° cut hidden behind the knot. */
  const strap = (left: boolean) => layer((c) => {
    const top = Math.max(0, bandTop - 3), height = Math.min(h, bandBottom + 3) - top;
    const [keep0, keep1] = left ? [0, w * 0.34] : [w * 0.66, w];
    c.drawImage(clean, keep0, top, keep1 - keep0, height, keep0, top, keep1 - keep0, height);
    const [sx0, sx1] = left ? [0.04 * w, 0.24 * w] : [0.76 * w, 0.96 * w];
    const tile = sx1 - sx0;
    const [f0, f1] = left ? [w * 0.34, cx + bandH * 0.35 + bandH] : [cx - bandH * 0.35 - bandH, w * 0.66];
    for (let x = f0; x < f1; x += tile) {
      const width = Math.min(tile, f1 - x);
      c.drawImage(clean, left ? sx0 : sx1 - width, top, width, height, x, top, width, height);
    }
    const tip = left ? cx + bandH * 0.35 : cx - bandH * 0.35, dir = left ? 1 : -1;
    const run = (bandBottom - bandTop + 6) / Math.tan((40 * Math.PI) / 180);
    c.globalCompositeOperation = "destination-out";
    c.filter = "blur(1px)";
    c.beginPath();
    c.moveTo(tip - dir * run, top - 4);
    c.lineTo(tip + dir * big, top - 4);
    c.lineTo(tip + dir * big, top + height + 4);
    c.lineTo(tip, top + height + 4);
    c.closePath();
    c.fill();
  });
  const cone = (dx: number) => Math.max(0, 1 - dx / (bandH * 1.15));
  const columns = (x0: number, x1: number, rect: (x: number, dx: number) => [number, number]) => (c: CanvasRenderingContext2D) => {
    for (let x = Math.floor(Math.max(x0, w * 0.34)); x < Math.ceil(Math.min(x1, w * 0.66)); x++) {
      const [y0, y1] = rect(x, Math.abs(x - cx));
      if (y1 > y0) c.fillRect(x, y0, 1, y1 - y0);
    }
  };
  const loop = (x0: number, x1: number) => mask(columns(x0, x1, (_x, dx) => [0, bandTop - 1 + cone(dx) * (cy - bandTop + 2)]));
  const tail = (x0: number, x1: number) => mask(columns(x0, x1, (_x, dx) => [bandBottom + 1 - cone(dx) * (bandBottom - cy + 2), h]));
  return {
    full: clean.toDataURL("image/png"),
    leftStrap: strap(true),
    rightStrap: strap(false),
    leftLoop: loop(0, cx + bandH * 0.12),
    rightLoop: loop(cx - bandH * 0.12, w),
    leftTail: tail(0, cx + bandH * 0.10),
    rightTail: tail(cx - bandH * 0.10, w),
    knot: mask((c) => { c.beginPath(); c.ellipse(cx, cy, bandH * 0.82, bandH * 0.80, 0, 0, Math.PI * 2); c.fill(); }),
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
      className={`absolute inset-y-0 w-[51.5%] border-y border-card/55 bg-card/35 sm:bg-transparent sm:backdrop-blur-[2.1px] [backface-visibility:hidden] [transform-style:preserve-3d] will-change-transform ${left
        ? "left-0 z-10 origin-left border-l border-r border-r-card/40 bg-[var(--vellum-left)] shadow-[var(--vellum-left-shadow)]"
        : "right-0 z-20 origin-right border-l border-r border-l-card/45 bg-[var(--vellum-right)] shadow-[var(--vellum-right-shadow)]"}`}
      initial={false}
      animate={revealed ? { rotateY: left ? -104 : 104, opacity: [1, 0.92, 0.42, 0] } : { rotateY: 0, opacity: 1 }}
      transition={instant ?? (revealed ? { delay: left ? 1.94 : 1.80, duration: 1.75, ease: WING_EASE, opacity: { delay: left ? 1.94 : 1.80, duration: 1.75, times: [0, 0.56, 0.82, 1], ease: WING_EASE } } : { duration: 0 })}
    >
      <div className="absolute inset-0 opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      <div className={`absolute inset-0 ${left ? "bg-[image:var(--vellum-light)]" : "bg-[image:var(--vellum-right-light)]"}`} />
    </motion.div>
  );
  const fadePrint = instant ?? (revealed ? { delay: 3.18, duration: 0.52 } : { duration: 0 });
  const fadeCardDetails = instant ?? (revealed ? { delay: 3.05, duration: 0.65 } : { duration: 0 });
  type PieceKey = "leftStrap" | "rightStrap" | "leftLoop" | "rightLoop" | "leftTail" | "rightTail" | "knot";
  const piece = (key: PieceKey, closed: TargetAndTransition, opened: TargetAndTransition, transition: Transition) => parts && (
    <motion.img key={key} data-silk={key} src={parts[key]} alt="" className={silkClass} style={{ transformOrigin: origin }}
      initial={false} animate={revealed ? opened : closed} transition={instant ?? (revealed ? transition : { duration: 0 })} />
  );
  const hiddenPiece = { opacity: 0, x: "0%", y: "0%", rotate: 0, scale: 1, scaleX: 1, scaleY: 1 };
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
      transition={instant ?? (revealed ? { delay: 3.62, duration: 0.95, ease: [0.35, 0, 0.2, 1] } : { duration: 0.6 })}
      onAnimationComplete={() => { if (opening) onDone(); }}
      style={{ pointerEvents: open ? "none" : "auto" }}
    >
      <style>{VELLUM_MATERIAL}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--vellum-vignette)]" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-6">
        <div className="relative aspect-[5/7] w-[min(86vw,20.5rem)] max-w-[calc((100dvh-9rem)*5/7)] [perspective:2400px]">
          <motion.div aria-hidden className="absolute -inset-x-3 -bottom-5 top-6 rounded-[50%] bg-[var(--vellum-shadow)] blur-2xl"
            initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadeCardDetails} />
          <motion.div className="absolute inset-0 overflow-hidden rounded-[2px] will-change-transform"
            initial={false} animate={revealed ? { scale: 1.12, y: -26 } : { scale: 1, y: 0 }}
            transition={instant ?? (revealed ? { delay: 3.05, duration: 1.0, ease: [0.4, 0, 0.2, 1] } : { duration: 0 })}>
            <motion.div aria-hidden className="absolute inset-0 bg-card" initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadeCardDetails} />
            <div aria-hidden className="absolute inset-0 opacity-30 mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
            <div aria-hidden className="absolute inset-0 bg-[image:var(--vellum-wash)]" />
            <motion.div aria-hidden className="absolute inset-0 shadow-[0_18px_42px_-16px_var(--vellum-card-shadow)]" initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadeCardDetails} />
            <div className="absolute inset-0">
              <motion.div aria-hidden className="pointer-events-none absolute inset-[12px] border border-taupe/45 shadow-[inset_0_1px_0_var(--vellum-highlight)]" initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadeCardDetails} />
              <motion.div initial={false} animate={{ opacity: revealed ? 0 : 1 }} transition={fadePrint} className="absolute inset-0">
              <div className="absolute inset-x-0 top-[10%] flex flex-col items-center px-6 text-center">
                <p className="font-serif text-[9px] uppercase tracking-[0.34em] text-ink/65">Wir haben uns verlobt</p>
                <div className="relative mt-3 flex flex-col items-center font-script leading-[1.02] text-ink">
                  <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[120%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[image:var(--vellum-wash)] opacity-90 blur-md" />
                  <span className="text-[2.3rem] sm:text-[2.55rem]">Anna-Lena</span>
                  <span className="my-0.5 font-serif text-[1rem] italic text-ink/70">&amp;</span>
                  <span className="text-[2.3rem] sm:text-[2.55rem]">Matthias</span>
                </div>
                <p className="mt-4 max-w-[14rem] font-serif text-[12px] italic leading-[1.5] text-ink/75">Du bist herzlich eingeladen, diesen besonderen Tag mit uns zu feiern.</p>
              </div>
              <div className="absolute inset-x-0 bottom-[9%] flex flex-col items-center px-6 text-center">
                <p className="font-serif text-[9px] uppercase tracking-[0.28em] tabular-nums lining-nums text-ink/75">Freitag · 25 · Juni 2027</p>
                <p className="mt-1.5 font-serif text-[13px] tracking-[0.02em] text-ink/85">Standesamt Nandlstadt</p>
              </div>
              </motion.div>
            </div>
          </motion.div>
          {wing(true)}
          {wing(false)}
          <div data-silk-clip aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[2px]">
            <div className="absolute inset-x-[-2%] top-[55%] aspect-[16/9] w-[104%] -translate-y-1/2">
              <motion.img data-silk="full" src={parts?.full ?? silkRibbonSrc} alt="" loading="eager" fetchPriority="high" className={silkClass}
                initial={false}
                animate={revealed ? { opacity: 0, scale: 1 } : { opacity: 1, scale: [1, 1.006, 1] }}
                transition={instant ?? (revealed ? { duration: 0.12 } : { duration: 8, repeat: Infinity, ease: "easeInOut" })} />
              {(["left", "right"] as const).map((side) => {
                const d = side === "left" ? 1 : -1;
                return [
                  piece(`${side}Strap`, hiddenPiece, { opacity: [1, 1, 0.9], x: ["0%", `${-1.2 * d}%`, `${-105 * d}%`], y: ["0%", "0%", "2.5%"], rotate: [0, 0, -1.6 * d] },
                    { delay: 0.05, duration: 2.25, times: [0, 0.24, 1], ease: SILK_EASE }),
                  piece(`${side}Tail`, hiddenPiece, { opacity: [1, 1, 0], scale: [1, 0.88, 0.05], rotate: [0, 6 * d, 14 * d] },
                    { delay: side === "left" ? 0.22 : 0.32, duration: side === "left" ? 0.88 : 0.90, times: [0, 0.3, 1], ease: SILK_EASE }),
                  piece(`${side}Loop`, hiddenPiece, { opacity: [1, 1, 0], scale: [1, 0.9, 0.05], rotate: [0, 4 * d, 10 * d] },
                    { delay: side === "left" ? 0.18 : 0.30, duration: side === "left" ? 0.88 : 0.90, times: [0, 0.3, 1], ease: SILK_EASE }),
                ];
              })}
              {piece("knot", hiddenPiece, { opacity: [1, 1, 0], scaleX: [1, 0.9, 1.32], scaleY: [1, 0.92, 0.4] }, { delay: 0.05, duration: 1.18, times: [0, 0.55, 1], ease: SILK_EASE })}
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
