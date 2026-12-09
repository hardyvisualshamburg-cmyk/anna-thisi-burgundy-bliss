import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from "motion/react";
import { Button } from "@/components/ui/button";
import { PolaroidTriptych } from "./invitation/polaroid-triptych";
import { CALENDAR_ICS } from "@/lib/event-date";
import { RibbonCard } from "./invitation/ribbon-card";
import { RIBBON } from "./invitation/ribbon-timeline";
import { GuestCorner } from "./invitation/guest-corner";

const OUT = [0.16, 1, 0.3, 1] as const;
const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.32 0 0 0 0 0.28 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")";

function Invitation({ instant, revealed, onReplay }: { instant: boolean; revealed: boolean; onReplay: () => void }) {
  const [plural, setPlural] = useState(false);
  useEffect(() => { setPlural(new URLSearchParams(window.location.search).get("an") === "ihr"); }, []);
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
      <div className="relative mx-auto w-full max-w-[29rem] rounded-[1.5px] border-0 bg-[rgb(245_240_231/0.55)] px-7 py-14 shadow-[inset_0_1.5px_3px_rgb(115_100_80/0.15),inset_1.5px_0_3px_rgb(115_100_80/0.1),inset_0_-1px_0_rgb(255_255_255/0.88),inset_-1px_0_0_rgb(255_255_255/0.75),0_1px_0_rgb(255_255_255/0.8)] sm:max-w-[33rem] sm:px-14 sm:py-20">
        <motion.p {...reveal(startBeat)} className="font-sans text-[9.5px] font-light uppercase tracking-[0.46em] text-ink/50">Wir haben uns verlobt</motion.p>
        <h1 className="mt-8 flex flex-col items-center text-ink">
          <motion.span {...inkFlow(startBeat + 0.12)} className="font-script text-[clamp(3.45rem,14vw,5.4rem)] leading-[1.06] text-ink">Anna-Lena</motion.span>
          <motion.span {...reveal(startBeat + 0.4)} className="my-1.5 font-serif text-[clamp(1.5rem,3.8vw,1.9rem)] font-light italic leading-none text-ink/55">&amp;</motion.span>
          <motion.span {...inkFlow(startBeat + 0.3)} className="font-script text-[clamp(3.45rem,14vw,5.4rem)] leading-[1.06] text-ink">Matthias</motion.span>
        </h1>
        <motion.p {...reveal(startBeat + 0.45)} className="mx-auto mt-11 max-w-[19.5rem] font-serif text-[clamp(1.14rem,3.8vw,1.3rem)] font-normal italic leading-[1.68] text-ink/80 sm:mt-12 sm:max-w-[22rem]">
          {plural ? "Ihr seid herzlich eingeladen," : "Du bist herzlich eingeladen,"}
          <br />
          diesen besonderen Tag mit uns zu feiern.
        </motion.p>
        <motion.div {...reveal(startBeat + 0.65)} className="mt-10 flex flex-col items-center sm:mt-11">
          <span aria-hidden className="h-px w-7 bg-taupe/55" />
          <p className="mt-10 font-serif text-[clamp(1.18rem,3.9vw,1.38rem)] font-normal uppercase tracking-[0.22em] lining-nums text-ink sm:mt-11">Freitag, 25. Juni 2027</p>
          <p className="mt-3.5 font-serif text-[1.08rem] font-normal tracking-[0.02em] text-ink/80 sm:text-[1.16rem]">Standesamt Nandlstadt · 13:00 Uhr</p>
          <p className="mt-1 font-serif text-[1.02rem] italic text-ink/60 sm:text-[1.08rem]">anschließende Feier im Garten</p>
        </motion.div>
      </div>
      <motion.div {...reveal(startBeat + 0.85)} className="mt-7 flex items-center justify-center gap-5 font-sans text-[9.5px] uppercase tracking-[0.3em] text-ink/55">
        <a href={CALENDAR_ICS} download="anna-lena-matthias-hochzeit.ics" className="border-b border-taupe/75 pb-1 transition-colors duration-300 hover:border-ink hover:text-ink">Termin speichern</a>
        <span aria-hidden className="text-taupe">·</span>
        <a href="https://www.google.com/maps/search/?api=1&query=Standesamt+Nandlstadt+85405+Nandlstadt" target="_blank" rel="noopener noreferrer" className="border-b border-taupe/75 pb-1 transition-colors duration-300 hover:border-ink hover:text-ink">Anfahrt</a>
      </motion.div>

      <div className="mt-16 w-full sm:mt-20"><PolaroidTriptych /></div>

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
