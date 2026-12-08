import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from "motion/react";
import { Button } from "@/components/ui/button";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";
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

const STORY = [
  { src: pubPhoto.url, label: "Matthias in seinem Element" },
  { src: storyRing, label: "Sie hat Ja gesagt" },
  { src: selfiePhoto.url, label: "Ganz der Romantiker" },
];

const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.32 0 0 0 0 0.28 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")";

function Invitation({ instant, revealed, onReplay }: { instant: boolean; revealed: boolean; onReplay: () => void }) {
  const days = useEventDays();
  const startBeat = instant ? 0 : 1.35;
  const reveal = (delay: number) => {
    const hidden = { opacity: 0, y: 10, filter: "blur(3px)" };
    return {
      initial: instant ? false : hidden,
      animate: instant || revealed ? { opacity: 1, y: 0, filter: "blur(0px)" } : hidden,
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
          --hero-action-shadow: color-mix(in srgb, var(--ink) 45%, transparent);
          --hero-secondary-shadow: color-mix(in srgb, var(--ink) 14%, transparent);
          --wash-mask: radial-gradient(ellipse 64% 58% at 50% 50%, rgb(0 0 0) 42%, rgb(0 0 0 / 0.5) 68%, transparent 86%);
        }
      `}</style>
      <div data-invitation-hero className="invitation-hero relative isolate flex w-full flex-col items-center">
        <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-[4/3] w-[min(96vw,40rem)] -translate-x-1/2 -translate-y-[48%] select-none">
          <motion.img src={watercolorWash.url} alt="" loading="eager" fetchPriority="high" className="h-full w-full object-contain mix-blend-multiply opacity-[0.72]"
            style={{ WebkitMaskImage: "var(--wash-mask)", maskImage: "var(--wash-mask)" }}
            initial={instant ? false : { opacity: 0, scale: 0.91 }}
            animate={instant || revealed ? { opacity: 0.72, scale: 1 } : { opacity: 0, scale: 0.91 }}
            transition={instant ? { duration: 0 } : { duration: 1.8, delay: revealed ? startBeat : 0, ease: OUT }} />
        </div>
        <motion.p {...reveal(startBeat)} className="font-sans text-[10.5px] font-light uppercase tracking-[0.44em] text-ink/65 [text-shadow:var(--hero-press)] sm:text-[11px]">
          WIR HABEN UNS VERLOBT
        </motion.p>
        <h1 className="mt-7 flex flex-col items-center text-ink">
          <motion.span {...inkFlow(startBeat + 0.12)} className="font-script text-[3.6rem] leading-[1.04] text-ink [text-shadow:0_1px_0_var(--hero-light)] sm:text-[6.3rem]">Anna-Lena</motion.span>
          <motion.span className="-my-1 flex items-center gap-3.5"
            initial={instant ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: instant || revealed ? 1 : 0, scale: instant || revealed ? 1 : 0.94 }}
            transition={instant ? { duration: 0 } : { delay: revealed ? startBeat + 0.52 : 0, duration: 0.8, ease: OUT }}>
            <span aria-hidden className="h-px w-6 bg-taupe/65 shadow-[0_1px_0_var(--hero-light)] sm:w-8" />
            <span className="font-serif text-[1.85rem] font-light italic leading-none text-teal sm:text-[2.5rem]">&amp;</span>
            <span aria-hidden className="h-px w-6 bg-taupe/65 shadow-[0_1px_0_var(--hero-light)] sm:w-8" />
          </motion.span>
          <motion.span {...inkFlow(startBeat + 0.68)} className="font-script text-[3.6rem] leading-[1.04] text-ink [text-shadow:0_1px_0_var(--hero-light)] sm:text-[6.3rem]">Matthias</motion.span>
        </h1>
        <motion.div {...reveal(startBeat + 0.4)} className="mt-10 flex w-full flex-col items-center">
          <div className="flex w-full items-center justify-center gap-4 sm:gap-6">
            <div className="w-[6.7rem] min-w-0 border-y border-taupe/60 py-2 text-center shadow-[0_1px_0_var(--hero-light)] sm:w-[8rem]">
              <span className="block font-sans text-[10px] uppercase tracking-[0.32em] text-ink/75 sm:text-[11px]">FREITAG</span>
            </div>
            <span className="px-1 font-serif text-[3.25rem] font-light leading-none lining-nums text-ink [text-shadow:var(--hero-press)] sm:text-[4.5rem]">25</span>
            <div className="w-[6.7rem] min-w-0 border-y border-taupe/60 py-2 text-center shadow-[0_1px_0_var(--hero-light)] sm:w-[8rem]">
              <span className="block whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.26em] lining-nums tabular-nums text-ink/75 sm:text-[11px]">JUNI 2027</span>
            </div>
          </div>
          <div className="mt-6 text-center">
            <p className="font-serif text-[1.35rem] italic leading-snug text-ink/90 sm:text-[1.55rem]">Standesamt Nandlstadt</p>
            <p className="mt-1 font-sans text-[10px] uppercase tracking-[0.34em] text-ink/55">85405 NANDLSTADT</p>
          </div>
        </motion.div>
        <motion.p {...reveal(startBeat + 0.65)} className="mt-7 font-serif text-[16px] italic text-sage sm:text-[17px]">Noch {days} Tage bis zu unserem Ja-Wort</motion.p>
        <motion.div {...reveal(startBeat + 0.8)} className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Button asChild className="group relative inline-flex h-auto items-center justify-center rounded-[2px] bg-ink px-6 py-3.5 font-sans text-[10px] uppercase tracking-[0.28em] text-cream ring-1 ring-inset ring-taupe/35 shadow-[0_10px_24px_-10px_var(--hero-action-shadow)] transition-all duration-300 hover:-translate-y-[1px] hover:bg-teal sm:px-7 sm:text-[10.5px]">
            <a href={CALENDAR_ICS} download="anna-lena-matthias-hochzeit.ics">Termin vormerken</a>
          </Button>
          <Button asChild variant="outline" className="inline-flex h-auto items-center justify-center rounded-[2px] border border-taupe/75 bg-card/75 px-6 py-3.5 font-sans text-[10px] uppercase tracking-[0.28em] text-ink backdrop-blur-[2px] shadow-[0_6px_16px_-8px_var(--hero-secondary-shadow),inset_0_1px_0_var(--hero-light)] transition-all duration-300 hover:-translate-y-[1px] hover:border-ink/45 hover:bg-card sm:px-7 sm:text-[10.5px]">
            <a href="https://www.google.com/maps/search/?api=1&query=Standesamt+Nandlstadt+85405+Nandlstadt" target="_blank" rel="noopener noreferrer">Standort &amp; Route</a>
          </Button>
        </motion.div>
      </div>

      <div className="mt-14 grid w-full grid-cols-3 gap-3 sm:gap-5" aria-label="Unsere Geschichte">
        {STORY.map((p, i) => (
          <motion.figure
            key={p.label}
            className="bg-card p-1.5 pb-0 shadow-[0_1px_2px_rgb(20_30_45/0.12),0_18px_30px_-18px_rgb(20_30_45/0.45)] sm:p-2 sm:pb-0"
            initial={instant ? false : { opacity: 0, y: 24, rotate: 0 }}
            animate={instant || revealed ? { opacity: 1, y: i === 1 ? -8 : 0, rotate: [-2.5, 0, 2.5][i] ?? 0 } : { opacity: 0, y: 24, rotate: 0 }}
            transition={instant ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 18, delay: revealed ? BEATS.extras + 0.3 + i * 0.12 : 0 }}
          >
            <img src={p.src} alt={p.label} width={768} height={896} loading="eager" fetchPriority="high" className="aspect-[4/5] w-full object-cover saturate-[0.85]" />
            <figcaption className="py-2 font-serif text-[11px] italic leading-tight text-ink/70 sm:text-sm">{p.label}</figcaption>
          </motion.figure>
        ))}
      </div>

      <motion.p {...reveal(BEATS.extras + 0.6)} className="mt-12 font-script text-3xl text-ink/85 sm:text-4xl">
        Einladung folgt
      </motion.p>
      <motion.div {...reveal(BEATS.extras + 0.8)} className="w-full flex justify-center"><GuestCorner /></motion.div>
      <motion.div {...reveal(BEATS.extras + 0.7)} className="mt-12">
        <Button variant="link" onClick={onReplay} className="mt-3 text-[9px] uppercase tracking-[0.35em] text-ink/50 underline-offset-4 hover:underline">
          Nochmal ansehen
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
          className={`relative z-0 min-h-[100dvh] ${shown === "open" ? "pointer-events-auto" : "pointer-events-none"}`}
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
