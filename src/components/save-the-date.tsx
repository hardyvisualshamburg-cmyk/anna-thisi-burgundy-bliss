import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from "motion/react";
import { Button } from "@/components/ui/button";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";
import { InkName } from "./invitation/ink-name";
import { NAME_PATHS } from "./invitation/name-paths";
import { BEATS } from "./invitation/writing-timeline";

const OUT = [0.16, 1, 0.3, 1] as const;
const DATE = new Date("2027-06-25T11:00:00+02:00");

function useCountdown() {
  const [d, setD] = useState<number[] | null>(null);
  useEffect(() => {
    const tick = () => {
      const t = Math.max(0, DATE.getTime() - Date.now());
      setD([Math.floor(t / 864e5), Math.floor((t / 36e5) % 24), Math.floor((t / 6e4) % 60), Math.floor((t / 1e3) % 60)]);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return d;
}

const ICS = `data:text/calendar;charset=utf-8,${encodeURIComponent(
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AnnaLenaMatthias//DE",
    "BEGIN:VEVENT",
    "UID:annalena-matthias-20270625",
    "DTSTART;VALUE=DATE:20270625",
    "DTEND;VALUE=DATE:20270626",
    "SUMMARY:Anna-Lena & Matthias · Standesamt",
    "LOCATION:Standesamt Nandlstadt\\, 85405 Nandlstadt",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n"),
)}`;

const STORY = [
  { src: pubPhoto.url, label: "Matthias in seinem Element" },
  { src: storyRing, label: "Sie hat Ja gesagt" },
  { src: selfiePhoto.url, label: "Ganz der Romantiker" },
];

const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.32 0 0 0 0 0.28 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")";

/** Watercolour wash that soaks outward into wet paper behind the names. */
function Wash({ instant }: { instant: boolean }) {
  const [start, end] = BEATS.wash;
  const blobs = [
    { c: "var(--wash-blue)", x: "38%", y: "44%", w: "60%", o: 0.38, d: 0 },
    { c: "var(--wash-olive)", x: "64%", y: "60%", w: "48%", o: 0.32, d: 0.15 },
    { c: "var(--wash-taupe)", x: "54%", y: "30%", w: "44%", o: 0.4, d: 0.3 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-[-12%] inset-y-[-25%]" style={{ filter: "url(#watercolour)" }}>
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-multiply"
          style={{ left: b.x, top: b.y, width: b.w, background: `radial-gradient(circle, ${b.c} 0%, color-mix(in oklab, ${b.c} 60%, transparent) 38%, transparent 70%)` }}
          initial={instant ? false : { opacity: 0, scale: 0.35 }}
          animate={{ opacity: b.o, scale: 1 }}
          transition={instant ? { duration: 0 } : { delay: start + b.d, duration: end - start + 0.8, ease: [0.2, 0.7, 0.2, 1] }}
        />
      ))}
    </div>
  );
}

function Invitation({ instant, onReplay }: { instant: boolean; onReplay: () => void }) {
  const cd = useCountdown();
  const reveal = (delay: number) => ({
    initial: instant ? false : { opacity: 0, y: 10, filter: "blur(3px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: instant ? { duration: 0 } : { duration: 1.1, delay, ease: OUT },
  });
  const press = "[text-shadow:0_1px_0_rgb(255_255_255/0.7),0_-0.5px_0_rgb(20_30_45/0.25)]";
  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-6 pt-[9svh] pb-16 text-center sm:pt-[11svh]">
      <motion.p {...reveal(BEATS.details)} className={`text-[10px] uppercase tracking-[0.6em] text-ink/70 sm:text-xs ${press}`}>
        Wir haben uns verlobt
      </motion.p>

      <div className="relative mt-8 w-full">
        <Wash instant={instant} />
        <h1 className="relative flex flex-col items-center">
          <InkName label="Anna-Lena" glyphs={NAME_PATHS.first.glyphs} width={NAME_PATHS.first.width} span={BEATS.firstName} instant={instant} className="w-[min(86vw,34rem)]" />
          <InkName label="und" glyphs={NAME_PATHS.amp.glyphs} width={NAME_PATHS.amp.width} span={BEATS.ampersand} instant={instant} className="-my-[3%] w-[min(14vw,4.5rem)]" />
          <InkName label="Matthias" glyphs={NAME_PATHS.second.glyphs} width={NAME_PATHS.second.width} span={BEATS.secondName} instant={instant} className="w-[min(62vw,25rem)]" />
        </h1>
      </div>

      <motion.div {...reveal(BEATS.details + 0.15)} className={`mt-10 flex items-center gap-5 font-serif text-ink sm:gap-7 ${press}`}>
        <span className="text-[clamp(2.2rem,9vw,3.6rem)] font-light leading-none">25</span>
        <span className="flex flex-col items-center border-x border-ink/25 px-5 sm:px-7">
          <span className="font-sans text-[10px] uppercase tracking-[0.45em] text-ink/70 sm:text-xs">Juni</span>
          <span className="text-lg italic text-sage sm:text-xl">Freitag</span>
        </span>
        <span className="text-[clamp(2.2rem,9vw,3.6rem)] font-light leading-none">27</span>
      </motion.div>

      <motion.p {...reveal(BEATS.details + 0.3)} className={`mt-6 font-serif text-lg italic text-ink/85 sm:text-xl ${press}`}>
        Standesamt Nandlstadt
        <span className="block font-sans text-[11px] not-italic tracking-[0.25em] text-ink/55">85405 NANDLSTADT</span>
      </motion.p>

      <motion.div {...reveal(BEATS.extras)} className="mt-9 flex gap-6 text-ink sm:gap-9" aria-label="Countdown">
        {["Tage", "Std", "Min", "Sek"].map((l, i) => (
          <div key={l} className="flex flex-col items-center">
            <span className="font-serif text-2xl font-light tabular-nums sm:text-3xl">{cd ? String(cd[i]).padStart(2, "0") : "––"}</span>
            <span className="text-[9px] uppercase tracking-[0.3em] text-ink/50">{l}</span>
          </div>
        ))}
      </motion.div>

      <motion.div {...reveal(BEATS.extras + 0.15)} className="mt-9 flex flex-wrap justify-center gap-3">
        <a href={ICS} download="anna-lena-matthias.ics" className="rounded-full bg-ink px-7 py-3 text-[10px] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-teal sm:text-xs">
          In den Kalender
        </a>
        <a
          href="https://www.google.com/maps/dir/?api=1&destination=Standesamt+Nandlstadt,+85405+Nandlstadt"
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-ink/30 px-7 py-3 text-[10px] uppercase tracking-[0.3em] text-ink transition-colors hover:border-ink sm:text-xs"
        >
          Route
        </a>
      </motion.div>

      <div className="mt-14 grid w-full grid-cols-3 gap-3 sm:gap-5" aria-label="Unsere Geschichte">
        {STORY.map((p, i) => (
          <motion.figure
            key={p.label}
            className="bg-card p-1.5 pb-0 shadow-[0_1px_2px_rgb(20_30_45/0.12),0_18px_30px_-18px_rgb(20_30_45/0.45)] sm:p-2 sm:pb-0"
            initial={instant ? false : { opacity: 0, y: 24, rotate: 0 }}
            animate={{ opacity: 1, y: i === 1 ? -8 : 0, rotate: [-2.5, 0, 2.5][i] ?? 0 }}
            transition={instant ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 18, delay: BEATS.extras + 0.3 + i * 0.12 }}
          >
            <img src={p.src} alt={p.label} width={768} height={896} loading="lazy" className="aspect-[4/5] w-full object-cover saturate-[0.85]" />
            <figcaption className="py-2 font-serif text-[11px] italic leading-tight text-ink/70 sm:text-sm">{p.label}</figcaption>
          </motion.figure>
        ))}
      </div>

      <motion.p {...reveal(BEATS.extras + 0.6)} className="mt-12 font-script text-3xl text-ink/85 sm:text-4xl">
        Einladung folgt
      </motion.p>
      <motion.div {...reveal(BEATS.extras + 0.7)}>
        <Button variant="link" onClick={onReplay} className="mt-3 text-[9px] uppercase tracking-[0.35em] text-ink/50 underline-offset-4 hover:underline">
          Nochmal ansehen
        </Button>
      </motion.div>
    </div>
  );
}

export function SaveTheDate() {
  const reduce = !!useReducedMotion();
  const [run, setRun] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const instant = reduce || skipped;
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

  useEffect(() => { started.current = performance.now(); }, [run]);
  const skip = () => { if (!instant && performance.now() - started.current < BEATS.done * 1000) setSkipped(true); };
  const replay = () => { setSkipped(false); setRun(r => r + 1); window.scrollTo({ top: 0 }); };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-[100svh] overflow-x-hidden bg-background" onPointerDown={skip}>
        <svg aria-hidden className="absolute h-0 w-0">
          <filter id="watercolour" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G" result="d" />
          </filter>
        </svg>
        <div aria-hidden className="pointer-events-none fixed inset-0 opacity-[0.22] mix-blend-multiply" style={{ backgroundImage: PAPER_NOISE }} />
        <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_55%,rgb(120_105_85/0.18))]" />
        <motion.div aria-hidden className="pointer-events-none fixed inset-0 mix-blend-soft-light" style={{ background: light }} />
        <Invitation key={run} instant={instant} onReplay={replay} />
      </main>
    </MotionConfig>
  );
}
