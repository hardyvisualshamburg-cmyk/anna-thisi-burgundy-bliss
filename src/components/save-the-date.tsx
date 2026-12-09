import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from "motion/react";
import { Button } from "@/components/ui/button";
import { PolaroidTriptych } from "./invitation/polaroid-triptych";
import watercolorWash from "@/assets/watercolor-wash.png.asset.json";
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
      const wr = Math.max(238, avg(0)), wg = Math.max(238, avg(1)), wb = Math.max(238, avg(2));
      const cutoff = 0.962;
      const unmix = (n: number, a: number) => Math.max(0, Math.min(255, Math.round((1 - (1 - n) / a) * 255)));
      for (let y = 0; y < ch; y++) {
        const ny = (y / (ch - 1)) * 2 - 1;
        for (let x = 0; x < cw; x++) {
          const i = (y * cw + x) * 4;
          const nx = (x / (cw - 1)) * 2 - 1;
          const dist = Math.hypot(nx / 0.9, ny / 0.86);
          if (dist >= 1) { px[i + 3] = 0; continue; }
          const edgeFade = dist <= 0.58 ? 1 : Math.pow(1 - (dist - 0.58) / 0.42, 1.7);
          const nr = Math.min(1, (px[i] ?? 255) / wr / cutoff), ng = Math.min(1, (px[i + 1] ?? 255) / wg / cutoff), nb = Math.min(1, (px[i + 2] ?? 255) / wb / cutoff);
          const minC = Math.min(nr, ng, nb);
          if (minC >= 1) { px[i + 3] = 0; continue; }
          const rawAlpha = Math.min(1, (1 - minC) * 1.32);
          px[i] = unmix(nr, rawAlpha); px[i + 1] = unmix(ng, rawAlpha); px[i + 2] = unmix(nb, rawAlpha);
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
  const days = useEventDays();
  const [plural, setPlural] = useState(false);
  useEffect(() => { setPlural(new URLSearchParams(window.location.search).get("an") === "ihr"); }, []);
  const cleanWatercolor = useWatercolorAlpha(watercolorWash.url);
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
        <div className="relative isolate flex w-full flex-col items-center">
        {cleanWatercolor && (
          <div aria-hidden className="pointer-events-none absolute top-[73%] left-1/2 z-0 aspect-[4/3] w-[min(138vw,42rem)] max-w-none -translate-x-1/2 -translate-y-1/2 select-none">
            <motion.img src={cleanWatercolor} alt="" className="h-full w-full object-contain mix-blend-multiply"
              initial={instant ? false : { opacity: 0, scale: 0.91 }}
              animate={instant || revealed ? { opacity: 0.56, scale: 1 } : { opacity: 0, scale: 0.91 }}
              transition={instant ? { duration: 0 } : { duration: 1.8, delay: revealed ? startBeat : 0, ease: OUT }} />
          </div>
        )}
        <motion.p {...reveal(startBeat)} className="relative z-10 font-sans text-[10.5px] font-light uppercase tracking-[0.44em] text-ink/65 [text-shadow:var(--hero-press)] sm:text-[11px]">
          WIR HABEN UNS VERLOBT
        </motion.p>
        <h1 className="relative z-10 mt-7 flex flex-col items-center text-ink">
          <motion.span {...inkFlow(startBeat + 0.12)} className="font-script text-[3.6rem] leading-[1.04] text-ink [text-shadow:0_1px_0_var(--hero-light)] sm:text-[6.3rem]">Anna-Lena</motion.span>
          <motion.span className="my-1.5 flex items-center"
            initial={instant ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: instant || revealed ? 1 : 0, scale: instant || revealed ? 1 : 0.94 }}
            transition={instant ? { duration: 0 } : { delay: revealed ? startBeat + 0.52 : 0, duration: 0.8, ease: OUT }}>
            <span className="font-serif text-[clamp(1.8rem,4.6vw,2.25rem)] font-light italic leading-none text-teal">&amp;</span>
          </motion.span>
          <motion.span {...inkFlow(startBeat + 0.68)} className="font-script text-[3.6rem] leading-[1.04] text-ink [text-shadow:0_1px_0_var(--hero-light)] sm:text-[6.3rem]">Matthias</motion.span>
        </h1>
        <motion.p {...reveal(startBeat + 0.95)} className="relative z-10 mt-7 max-w-[20rem] font-serif text-[clamp(1.14rem,4.1vw,1.34rem)] font-normal italic leading-[1.55] tracking-[0.01em] text-ink/85 sm:max-w-md">
          {plural ? "Ihr seid" : "Du bist"} herzlich eingeladen,
          <br />
          diesen besonderen Tag mit uns zu feiern.
        </motion.p>
        <motion.div {...reveal(startBeat + 1.05)} className="relative z-10 mt-6 flex w-full flex-col items-center">
          <div className="relative z-10 flex justify-center">
            <span aria-hidden className="h-[3.5px] w-[3.5px] rotate-45 bg-taupe/80" />
          </div>
          <div className="mt-6 flex w-full items-center justify-center gap-5 sm:gap-7">
            <div className="relative w-[6.5rem] min-w-0 py-2 text-center sm:w-[8rem]">
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent to-taupe/70" />
              <span className="block font-sans text-[10px] uppercase tracking-[0.32em] text-ink/75 sm:text-[11px]">FREITAG</span>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent to-taupe/70" />
            </div>
            <span className="font-serif text-[clamp(3.3rem,10.5vw,4.45rem)] font-light leading-[0.88] -translate-y-[1px] lining-nums text-ink [text-shadow:var(--hero-press)]">25</span>
            <div className="relative w-[6.5rem] min-w-0 py-2 text-center sm:w-[8rem]">
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-linear-to-l from-transparent to-taupe/70" />
              <span className="block whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.26em] lining-nums tabular-nums text-ink/75 sm:text-[11px]">JUNI 2027</span>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-linear-to-l from-transparent to-taupe/70" />
            </div>
          </div>
          <div className="mt-6 text-center">
            <p className="font-serif text-[1.4rem] font-normal not-italic tracking-[0.035em] text-ink sm:text-[1.58rem]">Standesamt Nandlstadt</p>
            <p className="mt-1 font-serif text-[15px] italic text-ink/75 sm:text-[16px]">Trauung um 13:00 Uhr · anschließende Feier im Garten</p>
            <p className="mt-1.5 font-sans text-[9px] uppercase tracking-[0.38em] text-ink/45">85405 NANDLSTADT</p>
          </div>
        </motion.div>
        </div>
        <motion.p {...reveal(startBeat + 1.15)} className="mt-7 font-sans text-[9.5px] uppercase tracking-[0.36em] lining-nums tabular-nums text-sage">· Noch {days} Tage bis zum Ja-Wort ·</motion.p>
        <motion.div {...reveal(startBeat + 1.25)} className="mt-7 flex flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          <a href={CALENDAR_ICS} download="anna-lena-matthias-hochzeit.ics" className="group inline-flex h-[40px] items-center justify-center gap-2 rounded-full border border-[#1a2a3b]/85 bg-linear-to-b from-[#2a3f56] to-[#1d2e40] px-4.5 font-sans text-[9.5px] font-normal uppercase tracking-[0.21em] text-[#f7f3eb] shadow-[0_10px_22px_-10px_rgb(24_38_54/0.48),inset_0_1px_0_rgb(255_255_255/0.16)] transition-all duration-300 hover:-translate-y-[1px] hover:from-[#36506b] hover:to-[#253a50] sm:px-6 sm:text-[10px] sm:tracking-[0.24em]">
            <svg aria-hidden width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-taupe transition-transform duration-300 group-hover:scale-105"><rect x="2" y="3" width="12" height="11" rx="1.5" /><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" strokeLinecap="round" /></svg>
            Termin speichern
          </a>
          <a href="https://www.google.com/maps/search/?api=1&query=Standesamt+Nandlstadt+85405+Nandlstadt" target="_blank" rel="noopener noreferrer" className="group inline-flex h-[40px] items-center justify-center gap-2 rounded-full border border-taupe/80 bg-[#fbf8f2]/80 px-4.5 font-sans text-[9.5px] font-normal uppercase tracking-[0.21em] text-ink/85 shadow-[0_6px_16px_-10px_rgb(24_38_54/0.14),inset_0_1px_0_rgb(255_255_255/0.9)] transition-all duration-300 hover:-translate-y-[1px] hover:border-ink/40 hover:bg-[#fdfbf7] hover:text-ink sm:px-5.5 sm:text-[10px] sm:tracking-[0.24em]">
            <svg aria-hidden width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-teal"><path d="M8 14.5s4.5-4.2 4.5-8a4.5 4.5 0 0 0-9 0c0 3.8 4.5 8 4.5 8Z" strokeLinejoin="round" /><circle cx="8" cy="6.5" r="1.6" /></svg>
            Anfahrt &amp; Karte
          </a>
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
