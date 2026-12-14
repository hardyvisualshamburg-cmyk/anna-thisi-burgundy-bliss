import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from "motion/react";
import { Button } from "@/components/ui/button";
import { PolaroidTriptych } from "./invitation/polaroid-triptych";
import { daysUntil } from "@/lib/event-date";
import { useVariant } from "./invitation/variant-context";
import { RibbonCard } from "./invitation/ribbon-card";
import { RIBBON } from "./invitation/ribbon-timeline";
import { GuestCorner } from "./invitation/guest-corner";
import { useLionAnthem, LionAnthemBanner } from "./invitation/lion-anthem";

const OUT = [0.16, 1, 0.3, 1] as const;
function useEventDays(date: { y: number; m: number; d: number }) {
  const [days, setDays] = useState(() => daysUntil(date));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      setDays(daysUntil(date));
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(update, tomorrow.getTime() - now.getTime() + 50);
    };
    update();
    const refresh = () => { if (document.visibilityState === "visible") { clearTimeout(timer); update(); } };
    document.addEventListener("visibilitychange", refresh);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [date]);
  return days;
}

function useWatercolorAlpha(src: string) {
  const [clean, setClean] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (cancelled) return;
      const scale = Math.min(1, (window.innerWidth < 640 ? 720 : 1100) / img.naturalWidth);
      const cw = Math.max(4, Math.round(img.naturalWidth * scale)), ch = Math.max(4, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = cw; canvas.height = ch;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, cw, ch);
      let data: ImageData;
      try { data = ctx.getImageData(0, 0, cw, ch); } catch { return; }
      const px = data.data;
      const corners: [number, number][] = [[2, 2], [cw - 3, 2], [2, ch - 3], [cw - 3, ch - 3]];
      const avg = (c: number) => corners.reduce((sum, [x, y]) => sum + (px[(y * cw + x) * 4 + c] ?? 255), 0) / 4;
      const wr = Math.max(240, avg(0)), wg = Math.max(240, avg(1)), wb = Math.max(240, avg(2));
      const cutoff = 0.972;
      for (let y = 0; y < ch; y++) {
        const ny = (y / (ch - 1)) * 2 - 1;
        const fadeY = Math.abs(ny) < 0.86 ? 1 : Math.max(0, 1 - (Math.abs(ny) - 0.86) / 0.14);
        for (let x = 0; x < cw; x++) {
          const i = (y * cw + x) * 4;
          const nx = (x / (cw - 1)) * 2 - 1;
          const fadeX = Math.abs(nx) < 0.92 ? 1 : Math.max(0, 1 - (Math.abs(nx) - 0.92) / 0.08);
          const edgeFade = fadeX * fadeY;
          const nr = Math.min(1, (px[i] ?? 255) / wr / cutoff), ng = Math.min(1, (px[i + 1] ?? 255) / wg / cutoff), nb = Math.min(1, (px[i + 2] ?? 255) / wb / cutoff);
          const minC = Math.min(nr, ng, nb);
          const rawAlpha = Math.min(1, Math.max(0, (1 - minC) * 1.15));
          if (rawAlpha <= 0.01) { px[i + 3] = 0; continue; }
          px[i] = Math.max(0, Math.min(255, Math.round((1 - (1 - nr) / rawAlpha) * 255)));
          px[i + 1] = Math.max(0, Math.min(255, Math.round((1 - (1 - ng) / rawAlpha) * 255)));
          px[i + 2] = Math.max(0, Math.min(255, Math.round((1 - (1 - nb) / rawAlpha) * 255)));
          px[i + 3] = Math.round(rawAlpha * edgeFade * 255);
        }
      }
      ctx.putImageData(data, 0, 0);
      setClean(canvas.toDataURL("image/png"));
    };
    img.src = src;
    return () => { cancelled = true; };
  }, [src]);
  return clean;
}

const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.32 0 0 0 0 0.28 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")";

function Invitation({ instant, revealed, onReplay }: { instant: boolean; revealed: boolean; onReplay: () => void }) {
  const { variant, k } = useVariant();
  const days = useEventDays(variant.date);
  const [plural, setPlural] = useState(false);
  const lion = useLionAnthem();
  useEffect(() => { setPlural(new URLSearchParams(window.location.search).get("an") === "ihr"); }, []);
  const cleanWatercolor = useWatercolorAlpha(variant.wash);
  const startBeat = instant ? 0 : 3.66;
  const CADENCE = [0, 0, 0.24, 0.48, 0.48, 0.72, 0.72] as const;
  const CALM = [0.25, 0.1, 0.25, 1] as const;
  const reveal = (delay: number) => {
    const hidden = { opacity: 0, y: 7 };
    return {
      initial: instant ? false : hidden,
      animate: instant || revealed ? { opacity: 1, y: 0 } : hidden,
      transition: instant ? { duration: 0 } : { duration: 1.25, delay: revealed ? delay : 0, ease: CALM },
    };
  };
  const BEATS = { details: instant ? 0 : RIBBON.content, extras: instant ? 0 : RIBBON.content + 0.9 };
  /** The complete hero arrives as one printed sheet; only micro-offsets separate its blocks. */
  const hero = (step: number) => ({
    initial: instant ? false as const : { opacity: 0, y: 7 },
    animate: instant || revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 7 },
    transition: instant ? { duration: 0 } : { duration: 1.25, delay: revealed ? startBeat + (CADENCE[step] ?? 0.72) : 0, ease: CALM },
  });
  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-6 pt-[9svh] pb-16 text-center sm:pt-[11svh]">
      <LionAnthemBanner on={lion.on} stop={lion.stop} />
      <style>{`
        .invitation-hero {
          --hero-light: color-mix(in srgb, var(--card) 80%, transparent);
          --hero-shadow: color-mix(in srgb, var(--ink) 20%, transparent);
          --hero-press: 0 1px 0 var(--hero-light), 0 -0.5px 0 var(--hero-shadow);
          --hero-action-shadow: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <div data-invitation-hero className="invitation-hero relative isolate flex w-full flex-col items-center">
        <motion.p {...hero(0)} className="relative z-10 font-serif text-[11.5px] font-normal uppercase tracking-[0.38em] text-ink/78 sm:text-[12px]">Wir heiraten</motion.p>
        <h1 className="relative mt-7 flex w-full flex-col items-center text-ink">
          {cleanWatercolor && (
            <span aria-hidden className="pointer-events-none absolute top-[50%] left-1/2 z-0 aspect-[21/9] w-[94vw] max-w-[24rem] -translate-x-1/2 -translate-y-1/2 -rotate-[2deg] scale-y-[1.35] select-none sm:w-[38rem] sm:max-w-none sm:rotate-0 sm:scale-y-100">
              <motion.img src={cleanWatercolor} alt="" style={{ filter: "var(--wash-filter, none)" }} className="h-full w-full object-contain mix-blend-multiply"
                initial={instant ? false : { opacity: 0, scale: 0.94 }}
                animate={instant || revealed ? { opacity: 0.42, scale: 1 } : { opacity: 0, scale: 0.94 }}
                transition={instant ? { duration: 0 } : { duration: 1.8, delay: revealed ? startBeat : 0, ease: OUT }} />
            </span>
          )}
          <motion.span {...hero(1)} className="relative z-10 font-script text-[clamp(3.6rem,15vw,6rem)] leading-[1.04] text-ink">Anna-Lena</motion.span>
          <motion.span {...hero(1)} className="relative z-10 my-1 font-serif text-[clamp(1.75rem,4.4vw,2.15rem)] font-normal italic leading-none text-ink/75">&amp;</motion.span>
          <motion.span {...hero(1)} className="relative z-10 font-script text-[clamp(3.6rem,15vw,6rem)] leading-[1.04] text-ink">Matthias</motion.span>
        </h1>
        <motion.p {...hero(2)} className="relative z-10 mt-10 max-w-[21rem] font-serif text-[clamp(1.2rem,3.9vw,1.36rem)] font-normal italic leading-[1.6] text-ink/85 sm:max-w-[24rem]">
          {plural ? "Ihr seid herzlich eingeladen," : "Du bist herzlich eingeladen,"}
          <br />
          diesen besonderen Tag mit uns zu feiern.
        </motion.p>
        <motion.div {...hero(3)} onClick={lion.tap} className="relative z-10 mt-9 flex select-none items-center justify-center gap-5 sm:gap-7 [-webkit-tap-highlight-color:transparent]">
          <div className="w-[7rem] border-y border-ink/20 py-2 text-center sm:w-[8.2rem]">
            <span className="block font-serif text-[11.5px] font-normal uppercase tracking-[0.28em] text-ink/80 sm:text-[12px]">{variant.weekday}</span>
          </div>
          <span className="px-1 font-serif text-[clamp(3.1rem,10vw,4.15rem)] font-normal leading-[0.88] -translate-y-[1px] lining-nums text-ink">{variant.day}</span>
          <div className="w-[7rem] border-y border-ink/20 py-2 text-center sm:w-[8.2rem]">
            <span className="block whitespace-nowrap font-serif text-[11.5px] font-normal uppercase tracking-[0.24em] lining-nums tabular-nums text-ink/80 sm:text-[12px]">{variant.monthYear}</span>
          </div>
        </motion.div>
        <motion.div {...hero(4)} className="relative z-10 mt-7 text-center">
          <p className="font-serif text-[clamp(1.34rem,4.3vw,1.55rem)] font-normal tracking-[0.02em] text-ink">{variant.venue}</p>
          {variant.address && (
            <address className="mt-2 font-serif text-[17px] not-italic leading-relaxed text-ink/85">
              <span className="block">{variant.address.street}</span>
              <span className="block">{variant.address.town}</span>
            </address>
          )}
          <p className="mt-1.5 font-serif text-[clamp(1.06rem,3.4vw,1.2rem)] font-normal italic leading-[1.48] lining-nums text-ink/75"><span>{variant.ceremony}</span>{variant.after && <><span aria-hidden className="hidden sm:inline"> · </span><br className="sm:hidden" /><span>{variant.after}</span></>}</p>
        </motion.div>
        <motion.p {...hero(5)} className="mt-7 font-serif text-[11px] font-normal uppercase tracking-[0.3em] lining-nums tabular-nums text-ink/72">Noch {days} Tage bis zum Ja-Wort</motion.p>
        <motion.div {...hero(6)} className="mt-7 grid w-full max-w-[21rem] grid-cols-2 gap-3">
          <a href={`/api/public/kalender.ics${variant.id === "kirche" ? "?v=kirche" : k ? `?k=${encodeURIComponent(k)}` : ""}`} download={variant.calendarFile} className="inline-flex h-[42px] items-center justify-center rounded-none border border-ink bg-ink px-3 font-serif text-[11px] font-normal uppercase whitespace-nowrap tracking-[0.14em] sm:px-4 sm:tracking-[0.25em] text-cream transition-colors duration-200 hover:bg-ink/88">Termin speichern</a>
          <a href={variant.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-[42px] items-center justify-center rounded-none border border-ink/35 bg-transparent px-3 font-serif text-[11px] font-normal uppercase whitespace-nowrap tracking-[0.14em] sm:px-4 sm:tracking-[0.25em] text-ink transition-colors duration-200 hover:border-ink hover:bg-ink/[0.04]">Anfahrt &amp; Karte</a>
        </motion.div>
      </div>

      <motion.div {...reveal(startBeat + 0.92)} className="mt-14 w-full"><PolaroidTriptych /></motion.div>

      <div className="w-full flex justify-center"><GuestCorner /></div>
      <motion.div aria-hidden {...reveal(BEATS.extras + 0.7)} className="mt-16 h-8 w-px bg-taupe/55" />
      <motion.p {...reveal(BEATS.extras + 0.7)} className="mt-5 font-script text-[clamp(2.6rem,10vw,3.6rem)] leading-tight text-ink">Wir freuen uns auf dich</motion.p>
      <motion.div {...reveal(BEATS.extras + 0.7)} className="mt-9">
        <Button variant="link" onClick={onReplay} className="h-auto p-0 font-sans text-[9.5px] uppercase tracking-[0.32em] text-ink/60 transition-colors hover:text-ink/75">
          Eröffnung erneut ansehen
        </Button>
      </motion.div>
    </div>
  );
}

export function SaveTheDate({ initialOpen = false }: { initialOpen?: boolean }) {
  const { variant } = useVariant();
  // Palette lives on <html> so portals (photo viewer, banners) share it.
  useLayoutEffect(() => { document.documentElement.dataset["variant"] = variant.id; }, [variant.id]);
  const reduce = !!useReducedMotion();
  const [run, setRun] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const instant = reduce || skipped || initialOpen;
  const started = useRef(0);

  // Soft light that follows the pointer or the tilt of the phone, catching the paper's tooth.
  const lx = useMotionValue(50), ly = useMotionValue(30);
  const sx = useSpring(lx, { stiffness: 40, damping: 20 }), sy = useSpring(ly, { stiffness: 40, damping: 20 });
  const light = useMotionTemplate`radial-gradient(circle at ${sx}% ${sy}%, rgb(255 250 240 / 0.55), transparent 55%)`;
  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => { lx.set((e.clientX / window.innerWidth) * 100); ly.set((e.clientY / window.innerHeight) * 100); };
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("pointermove", move); };
  }, [reduce, lx, ly]);

  const [stage, setStage] = useState<"closed" | "opening" | "open">(() => initialOpen ? "open" : "closed");
  const shown = reduce ? "open" : stage;
  useEffect(() => { started.current = performance.now(); }, [stage]);
  const skip = () => { if (shown === "opening" && performance.now() - started.current > 150) { setSkipped(true); setStage("open"); } };
  const replay = () => { setSkipped(false); setStage("closed"); setRun(r => r + 1); window.scrollTo({ top: 0 }); };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-[100dvh] overflow-x-hidden bg-background" style={{ ["--paper-noise" as string]: PAPER_NOISE }} onPointerDown={skip}>
        <div aria-hidden className="pointer-events-none fixed inset-0 opacity-[0.22] mix-blend-multiply" style={{ backgroundImage: "var(--paper-noise)" }} />
        <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_55%,rgb(120_105_85/0.18))]" />
        <motion.div aria-hidden className="pointer-events-none fixed inset-0 mix-blend-soft-light" style={{ background: light }} />

        <div
          data-layer="invitation"
          aria-hidden={shown !== "open"}
          inert={shown !== "open"}
          className={`relative isolate z-10 min-h-[100dvh] ${shown === "open" ? "pointer-events-auto" : "pointer-events-none"}`}
        >
          <Invitation key={run} instant={instant} revealed={shown !== "closed"} onReplay={replay} />
        </div>

        <RibbonCard
          key={`c${run}`}
          opening={shown === "opening"}
          open={shown === "open"}
          onOpen={() => setStage("opening")}
          onDone={() => setStage("open")}
        />
      </main>
    </MotionConfig>
  );
}
