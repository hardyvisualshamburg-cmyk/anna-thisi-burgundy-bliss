import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from "motion/react";
import { Button } from "@/components/ui/button";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";
import { CALENDAR_ICS, daysUntilEvent } from "@/lib/event-date";
import { RibbonCard } from "./invitation/ribbon-card";
import { RIBBON } from "./invitation/ribbon-timeline";
import { GuestCorner } from "./invitation/guest-corner";

const OUT = [0.16, 1, 0.3, 1] as const;

const STORY = [
  { src: pubPhoto.url, label: "Matthias in seinem Element" },
  { src: storyRing, label: "Sie hat Ja gesagt" },
  { src: selfiePhoto.url, label: "Ganz der Romantiker" },
];

const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.32 0 0 0 0 0.28 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")";

function Invitation({ instant, revealed, onReplay }: { instant: boolean; revealed: boolean; onReplay: () => void }) {
  const [days] = useState(() => daysUntilEvent());
  const reveal = (delay: number) => {
    const hidden = { opacity: 0, y: 10, filter: "blur(3px)" };
    return {
      initial: instant ? false : hidden,
      animate: instant || revealed ? { opacity: 1, y: 0, filter: "blur(0px)" } : hidden,
      transition: instant ? { duration: 0 } : { duration: 1.1, delay: revealed ? delay : 0, ease: OUT },
    };
  };
  const BEATS = { details: instant ? 0 : RIBBON.content, extras: instant ? 0 : RIBBON.content + 0.9 };
  const press = "[text-shadow:0_1px_0_rgb(255_255_255/0.7),0_-0.5px_0_rgb(20_30_45/0.25)]";
  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-6 pt-[9svh] pb-14 text-center sm:pt-[11svh]">
      <motion.p {...reveal(BEATS.details)} className={`text-[10px] uppercase tracking-[0.6em] text-ink/70 sm:text-xs ${press}`}>
        Wir haben uns verlobt
      </motion.p>

      <motion.h1 {...reveal(BEATS.details + 0.1)} className="mt-8 flex flex-col items-center font-script leading-[1.05] text-ink">
        <span className="text-[clamp(3.2rem,15vw,6rem)]">Anna-Lena</span>
        <span className="font-serif text-2xl italic text-sage sm:text-3xl">&amp;</span>
        <span className="text-[clamp(3.2rem,15vw,6rem)]">Matthias</span>
      </motion.h1>

      <motion.div {...reveal(BEATS.details + 0.15)} className={`mt-10 flex flex-col items-center text-ink ${press}`}>
        <p className="font-sans text-[10px] uppercase tracking-[0.48em] text-sage sm:text-xs">FREITAG</p>
        <div className="mt-5 grid grid-cols-[4.5rem_1px_4.5rem_1px_4.5rem] items-center">
          <span className="text-center font-serif text-[clamp(2.2rem,9vw,3.6rem)] font-light leading-none lining-nums tabular-nums">25</span>
          <span aria-hidden className="h-10 w-px bg-taupe/60" />
          <span className="text-center font-sans text-[10px] uppercase tracking-[0.45em] text-ink/70 sm:text-xs">JUNI</span>
          <span aria-hidden className="h-10 w-px bg-taupe/60" />
          <span className="text-center font-serif text-[clamp(2.2rem,9vw,3.6rem)] font-light leading-none lining-nums tabular-nums">2027</span>
        </div>
      </motion.div>

      <motion.p {...reveal(BEATS.details + 0.3)} className={`mt-6 font-serif text-lg italic text-ink/85 sm:text-xl ${press}`}>
        Standesamt Nandlstadt
        <span className="block font-sans text-[11px] not-italic tracking-[0.25em] text-ink/55">85405 NANDLSTADT</span>
      </motion.p>

      <motion.p {...reveal(BEATS.extras)} className="mt-9 font-sans text-[10px] uppercase tracking-[0.32em] text-sage lining-nums tabular-nums">
        NOCH {days} TAGE BIS ZUM JA-WORT
      </motion.p>

      <motion.div {...reveal(BEATS.extras + 0.15)} className="mt-9 flex justify-center">
        <a href={CALENDAR_ICS} download="anna-lena-matthias.ics" className="whitespace-nowrap rounded-full bg-ink px-5 py-3 text-[9px] uppercase tracking-[0.24em] text-cream transition-colors hover:bg-teal sm:px-7 sm:text-xs">
          TERMIN IM KALENDER VORMERKEN
        </a>
      </motion.div>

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

      <motion.div {...reveal(BEATS.extras + 0.8)} className="w-full flex justify-center"><GuestCorner /></motion.div>
      <motion.div {...reveal(BEATS.extras + 0.7)} className="mt-12">
        <Button variant="link" onClick={onReplay} className="mt-3 text-[9px] uppercase tracking-[0.35em] text-ink/50 underline-offset-4 hover:underline">
          Nochmal ansehen
        </Button>
      </motion.div>
      <motion.p {...reveal(BEATS.extras + 0.9)} className="mt-16 max-w-xs font-serif text-xl italic leading-relaxed text-ink/80 sm:text-2xl">
        Die offizielle Einladung mit allen Details folgt
      </motion.p>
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
          <div aria-hidden className="pointer-events-none absolute inset-3 border border-taupe/45" />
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
