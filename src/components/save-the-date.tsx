import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from "motion/react";
import { Button } from "@/components/ui/button";
import { PolaroidTriptych } from "./invitation/polaroid-triptych";
import watercolorRibbon from "@/assets/watercolor-ribbon-wash.jpg.asset.json";
import { CALENDAR_ICS, daysUntilEvent } from "@/lib/event-date";
import { RibbonCard } from "./invitation/ribbon-card";
import { RIBBON } from "./invitation/ribbon-timeline";
import { GuestCorner } from "./invitation/guest-corner";

const OUT = [0.16, 1, 0.3, 1] as const;
function useEventDays() {
  const [days, setDays] = useState(() => daysUntilEvent());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      setDays(daysUntilEvent());
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(update, tomorrow.getTime() - now.getTime() + 50);
    };
    update();
    const refresh = () => { if (document.visibilityState === "visible") { clearTimeout(timer); update(); } };
    document.addEventListener("visibilitychange", refresh);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);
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
      const scale = Math.min(1, 1100 / img.naturalWidth);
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
      const cutoff = 0.962;
      for (let y = 0; y < ch; y++) {
        const ny = (y / (ch - 1)) * 2 - 1;
        for (let x = 0; x < cw; x++) {
          const i = (y * cw + x) * 4;
          const nx = (x / (cw - 1)) * 2 - 1;
          const dist = Math.hypot(nx / 0.90, ny / 0.86);
          if (dist >= 0.92) { px[i + 3] = 0; continue; }
          const edgeFade = dist <= 0.28 ? 1 : Math.pow(Math.cos(((dist - 0.28) / (0.92 - 0.28)) * Math.PI * 0.5), 1.55);
          const nr = Math.min(1, (px[i] ?? 255) / wr / cutoff), ng = Math.min(1, (px[i + 1] ?? 255) / wg / cutoff), nb = Math.min(1, (px[i + 2] ?? 255) / wb / cutoff);
          const minC = Math.min(nr, ng, nb);
          const cleanRaw = Math.max(0, (1 - minC - 0.015) / 0.985);
          if (cleanRaw <= 0) { px[i + 3] = 0; continue; }
          const lifted = Math.pow(cleanRaw, 0.74);
          const softAlpha = lifted / (1 + lifted * 1.5);
          const baseR = Math.max(0, Math.min(255, (1 - (1 - nr) / Math.max(cleanRaw, 0.05)) * 255));
          const baseG = Math.max(0, Math.min(255, (1 - (1 - ng) / Math.max(cleanRaw, 0.05)) * 255));
          const baseB = Math.max(0, Math.min(255, (1 - (1 - nb) / Math.max(cleanRaw, 0.05)) * 255));
          px[i] = Math.round(baseR * 0.84 + 246 * 0.16);
          px[i + 1] = Math.round(baseG * 0.84 + 246 * 0.16);
          px[i + 2] = Math.round(baseB * 0.84 + 246 * 0.16);
          px[i + 3] = Math.round(softAlpha * edgeFade * 255);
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
  const days = useEventDays();
  const [plural, setPlural] = useState(false);
  useEffect(() => { setPlural(new URLSearchParams(window.location.search).get("an") === "ihr"); }, []);
  const cleanWatercolor = useWatercolorAlpha(watercolorRibbon.url);
  const startBeat = instant ? 0 : 1.35;
  const reveal = (delay: number) => {
    const hidden = { opacity: 0, y: 10 };
    return {
      initial: instant ? false : hidden,
      animate: instant || revealed ? { opacity: 1, y: 0 } : hidden,
      transition: instant ? { duration: 0 } : { duration: 1.1, delay: revealed ? delay : 0, ease: OUT },
    };
  };
  const BEATS = { details: instant ? 0 : RIBBON.content, extras: instant ? 0 : RIBBON.content + 0.9 };
  const inkFlow = (delay: number) => ({
    initial: instant ? false as const : { clipPath: "inset(-24% 100% -26% -8%)", opacity: 0.25 },
    animate: instant || revealed ? { clipPath: "inset(-24% -10% -26% -8%)", opacity: 1 } : { clipPath: "inset(-24% 100% -26% -8%)", opacity: 0.25 },
    transition: instant ? { duration: 0 } : { duration: 1.25, delay: revealed ? delay : 0, ease: [0.22, 1, 0.36, 1] as const },
  });
  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-6 pt-[9svh] pb-16 text-center sm:pt-[11svh]">
      <style>{`
        .invitation-hero {
          --hero-light: color-mix(in srgb, var(--card) 80%, transparent);
          --hero-shadow: color-mix(in srgb, var(--ink) 20%, transparent);
          --hero-press: 0 1px 0 var(--hero-light), 0 -0.5px 0 var(--hero-shadow);
          --hero-action-shadow: color-mix(in srgb, var(--ink) 48%, transparent);
        }
      `}</style>
      <div data-invitation-hero className="invitation-hero relative isolate flex w-full flex-col items-center">
        <motion.p {...reveal(startBeat)} className="relative z-10 font-serif text-[11.5px] font-normal uppercase tracking-[0.38em] text-ink/65 sm:text-[12px]">Wir haben uns verlobt</motion.p>
        <h1 className="relative mt-7 flex w-full flex-col items-center text-ink">
          {cleanWatercolor && (
            <span aria-hidden className="pointer-events-none absolute top-[51%] left-1/2 z-0 h-[116%] w-[84vw] max-w-[21rem] -translate-x-1/2 -translate-y-1/2 -rotate-[3deg] select-none sm:h-[120%] sm:w-[32rem] sm:max-w-none">
              <motion.img src={cleanWatercolor} alt="" className="h-full w-full object-fill mix-blend-multiply"
                style={{ WebkitMaskImage: "radial-gradient(ellipse 50% 47% at 50% 50%, black 36%, rgb(0 0 0 / 0.55) 68%, transparent 96%)", maskImage: "radial-gradient(ellipse 50% 47% at 50% 50%, black 36%, rgb(0 0 0 / 0.55) 68%, transparent 96%)" }}
                initial={instant ? false : { opacity: 0, scale: 0.94 }}
                animate={instant || revealed ? { opacity: 0.58, scale: 1 } : { opacity: 0, scale: 0.94 }}
                transition={instant ? { duration: 0 } : { duration: 1.8, delay: revealed ? startBeat : 0, ease: OUT }} />
            </span>
          )}
          <motion.span {...inkFlow(startBeat + 0.12)} className="relative z-10 font-script text-[clamp(3.6rem,15vw,6rem)] leading-[1.04] text-ink">Anna-Lena</motion.span>
          <motion.span className="relative z-10 my-1 font-serif text-[clamp(1.75rem,4.4vw,2.15rem)] font-normal italic leading-none text-ink/75"
            initial={instant ? false : { opacity: 0 }} animate={{ opacity: instant || revealed ? 1 : 0 }}
            transition={instant ? { duration: 0 } : { delay: revealed ? startBeat + 0.52 : 0, duration: 0.8, ease: OUT }}>&amp;</motion.span>
          <motion.span {...inkFlow(startBeat + 0.68)} className="relative z-10 font-script text-[clamp(3.6rem,15vw,6rem)] leading-[1.04] text-ink">Matthias</motion.span>
        </h1>
        <motion.p {...reveal(startBeat + 0.85)} className="relative z-10 mt-10 max-w-[21rem] font-serif text-[clamp(1.2rem,3.9vw,1.36rem)] font-normal italic leading-[1.6] text-ink/85 sm:max-w-[24rem]">
          {plural ? "Ihr seid herzlich eingeladen," : "Du bist herzlich eingeladen,"}
          <br />
          diesen besonderen Tag mit uns zu feiern.
        </motion.p>
        <motion.div {...reveal(startBeat + 1.0)} className="relative z-10 mt-9 flex items-center justify-center gap-5 sm:gap-7">
          <div className="w-[7rem] border-y border-ink/20 py-2 text-center sm:w-[8.2rem]">
            <span className="block font-serif text-[11.5px] font-normal uppercase tracking-[0.28em] text-ink/80 sm:text-[12px]">Freitag</span>
          </div>
          <span className="px-1 font-serif text-[clamp(3.1rem,10vw,4.15rem)] font-normal leading-[0.88] -translate-y-[1px] lining-nums text-ink">25</span>
          <div className="w-[7rem] border-y border-ink/20 py-2 text-center sm:w-[8.2rem]">
            <span className="block whitespace-nowrap font-serif text-[11.5px] font-normal uppercase tracking-[0.24em] lining-nums tabular-nums text-ink/80 sm:text-[12px]">Juni 2027</span>
          </div>
        </motion.div>
        <motion.div {...reveal(startBeat + 1.1)} className="relative z-10 mt-7 text-center">
          <p className="font-serif text-[clamp(1.34rem,4.3vw,1.55rem)] font-normal tracking-[0.02em] text-ink">Standesamt Nandlstadt</p>
          <p className="mt-1.5 font-serif text-[clamp(1.06rem,3.4vw,1.2rem)] font-normal italic leading-[1.48] lining-nums text-ink/75"><span>Trauung um 13:00 Uhr</span><span aria-hidden className="hidden sm:inline"> · </span><br className="sm:hidden" /><span>anschließende Feier im Garten</span></p>
        </motion.div>
        <motion.p {...reveal(startBeat + 1.25)} className="mt-7 font-serif text-[11px] font-normal uppercase tracking-[0.3em] lining-nums tabular-nums text-ink/55">Noch {days} Tage bis zum Ja-Wort</motion.p>
        <motion.div {...reveal(startBeat + 1.3)} className="mt-7 grid w-full max-w-[23.5rem] grid-cols-2 gap-3">
          <a href={CALENDAR_ICS} download="anna-lena-matthias-hochzeit.ics" className="inline-flex h-[42px] items-center justify-center rounded-none border border-ink bg-ink px-3 font-serif text-[11px] font-normal uppercase whitespace-nowrap tracking-[0.14em] sm:px-4 sm:tracking-[0.25em] text-cream transition-colors duration-200 hover:bg-ink/88">Termin speichern</a>
          <a href="https://www.google.com/maps/search/?api=1&query=Standesamt+Nandlstadt+85405+Nandlstadt" target="_blank" rel="noopener noreferrer" className="inline-flex h-[42px] items-center justify-center rounded-none border border-ink/35 bg-transparent px-3 font-serif text-[11px] font-normal uppercase whitespace-nowrap tracking-[0.14em] sm:px-4 sm:tracking-[0.25em] text-ink transition-colors duration-200 hover:border-ink hover:bg-ink/[0.04]">Anfahrt &amp; Karte</a>
        </motion.div>
      </div>

      <div className="mt-14 w-full"><PolaroidTriptych /></div>

      <motion.div {...reveal(BEATS.extras + 0.6)} className="w-full flex justify-center"><GuestCorner /></motion.div>
      <motion.div aria-hidden {...reveal(BEATS.extras + 0.7)} className="mt-16 h-8 w-px bg-taupe/55" />
      <motion.p {...reveal(BEATS.extras + 0.7)} className="mt-5 font-script text-[clamp(2.6rem,10vw,3.6rem)] leading-tight text-ink">Wir freuen uns auf euch</motion.p>
      <motion.p {...reveal(BEATS.extras + 0.7)} className="mt-2 max-w-xs font-serif text-[14.5px] italic leading-relaxed text-ink/65">Weitere Details zu Garten-Adresse &amp; Dresscode folgen mit der offiziellen Einladung.</motion.p>
      <motion.div {...reveal(BEATS.extras + 0.7)} className="mt-9">
        <Button variant="link" onClick={onReplay} className="h-auto p-0 font-sans text-[9.5px] uppercase tracking-[0.32em] text-ink/40 transition-colors hover:text-ink/75">
          Eröffnung erneut ansehen
        </Button>
      </motion.div>
    </div>
  );
}

export function SaveTheDate({ initialOpen = false }: { initialOpen?: boolean }) {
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
    const tilt = (e: DeviceOrientationEvent) => { if (e.gamma == null || e.beta == null) return; lx.set(50 + Math.max(-30, Math.min(30, e.gamma)) * 1.2); ly.set(30 + Math.max(-30, Math.min(30, e.beta - 45)) * 1); };
    window.addEventListener("pointermove", move);
    window.addEventListener("deviceorientation", tilt);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("deviceorientation", tilt); };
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
          className={`relative min-h-[100dvh] ${shown === "open" ? "pointer-events-auto" : "pointer-events-none"}`}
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
