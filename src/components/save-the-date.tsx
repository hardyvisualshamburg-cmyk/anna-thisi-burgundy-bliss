import { lazy, Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";
const EnvelopeScene = lazy(() => import("./envelope/envelope-scene"));
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
} from "motion/react";

const OUT = [0.16, 1, 0.3, 1] as const;
const WEDDING = new Date("2027-06-25T11:00:00+02:00");

type Phase = "closed" | "opening" | "open";

/* Olive sprig, drawn stroke by stroke */
function Sprig({ className, delay = 0, draw = true }: { className?: string; delay?: number; draw?: boolean }) {
  const leaves = [
    "M20 92 C 34 84, 46 70, 60 50",
    "M30 80 C 22 74, 18 66, 20 58 C 28 62, 32 70, 30 80Z",
    "M38 70 C 46 70, 54 66, 58 60 C 50 58, 42 62, 38 70Z",
    "M44 62 C 38 56, 36 48, 38 40 C 45 45, 47 53, 44 62Z",
    "M52 54 C 60 54, 68 50, 72 44 C 64 42, 56 46, 52 54Z",
    "M56 50 C 54 42, 56 34, 62 28 C 64 36, 62 44, 56 50Z",
  ];
  return (
    <svg viewBox="0 0 90 100" className={className} fill="none" aria-hidden>
      {leaves.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth={1}
          strokeLinecap="round"
          initial={draw ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: delay + i * 0.12, ease: OUT }}
        />
      ))}
    </svg>
  );
}

function Burst({ small }: { small: boolean }) {
  const [bits] = useState(() =>
    Array.from({ length: small ? 14 : 28 }, (_, i) => {
      const a = (i / (small ? 14 : 28)) * Math.PI * 2 + Math.random() * 0.4;
      const d = 30 + Math.random() * 45;
      return {
        x: Math.cos(a) * d,
        y: Math.sin(a) * d - 10,
        r: Math.random() * 720 - 360,
        s: 6 + Math.random() * 10,
        c: ["var(--peach)", "var(--rose)", "var(--terracotta)", "var(--sage)", "var(--gold)", "var(--burgundy)"][i % 6],
        delay: Math.random() * 0.15,
      };
    }),
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center" aria-hidden>
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute block"
          style={{ width: b.s, height: b.s * 1.4, background: b.c, borderRadius: "80% 0 80% 0", willChange: "transform" }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
          animate={{ x: `${b.x}vmin`, y: [`0vmin`, `${b.y}vmin`, `${b.y + 60}vmin`], rotate: b.r, opacity: [1, 1, 0], scale: 1 }}
          transition={{ duration: 2.6, delay: b.delay, ease: OUT }}
        />
      ))}
    </div>
  );
}

function useCountdown() {
  const [d, setD] = useState<number[] | null>(null);
  useEffect(() => {
    const tick = () => {
      const t = Math.max(0, WEDDING.getTime() - Date.now());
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
  { src: selfiePhoto.url, label: "Ganz der Romantiker" },
  { src: storyRing, label: "Sie hat Ja gesagt" },
];

function Story() {
  return (
    <div className="mt-9 flex items-start justify-center" aria-label="Unsere Geschichte">
      {STORY.map((p, i) => (
        <motion.figure
          key={p.label}
          className="-mx-2 w-[min(28vw,9.5rem)] bg-white p-1.5 pb-0 shadow-[0_10px_24px_-12px_rgb(60_30_20/0.45)] sm:-mx-1"
          initial={{ opacity: 0, y: 30, rotate: 0, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: i === 1 ? -6 : 4, rotate: [-6, 2, 5][i] ?? 0, filter: "blur(0px)" }}
          whileHover={{ y: -12, rotate: 0, scale: 1.06, zIndex: 2 }}
          whileTap={{ scale: 1.08, rotate: 0, zIndex: 2 }}
          transition={{ type: "spring", stiffness: 120, damping: 16, delay: 1.9 + i * 0.12 }}
          style={{ zIndex: i === 1 ? 1 : 0 }}
        >
          <img src={p.src} alt={p.label} width={768} height={896} loading="lazy" className="aspect-[6/7] w-full object-cover" />
          <figcaption className="py-1.5 px-0.5 font-script text-[11px] leading-tight text-ink/80 sm:text-base">{p.label}</figcaption>
        </motion.figure>
      ))}
    </div>
  );
}

function Card({ onReplay }: { onReplay: () => void }) {
  const cd = useCountdown();
  const item = (delay: number) => ({
    initial: { opacity: 0, y: 18, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1, delay, ease: OUT },
  });
  return (
    <motion.main
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-cream p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: OUT }}
    >
      <div className="relative flex min-h-full w-full max-w-3xl flex-col items-center justify-center border border-terracotta/30 px-5 py-8 text-center outline outline-1 outline-offset-[-10px] outline-terracotta/15 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-multiply"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.35 0 0 0 0 0.28 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")",
          }}
        />
        <Sprig className="absolute left-2 top-2 w-14 -scale-x-100 rotate-180 text-sage sm:w-20" delay={0.9} />
        <Sprig className="absolute bottom-2 right-2 w-14 text-sage sm:w-20" delay={1.1} />

        <motion.p {...item(0.6)} className="text-[10px] uppercase tracking-[0.6em] text-terracotta sm:text-xs">
          Wir haben uns verlobt
        </motion.p>

        <h1 className="mt-6 font-serif font-light leading-[0.9] text-ink">
          {["Anna-Lena", "Matthias"].map((n, i) => (
            <span key={n} className="block">
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block text-[clamp(2.6rem,min(13vw,10vh),6.5rem)]"
                  initial={{ y: "105%", filter: "blur(3px)" }}
                  animate={{ y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 1.2, delay: 0.75 + i * 0.25, ease: OUT }}
                >
                  {n}
                </motion.span>
              </span>
              {i === 0 && (
                <motion.span
                  className="-my-3 block font-script text-[clamp(2.5rem,11vw,5rem)] leading-none text-terracotta"
                  initial={{ opacity: 0, scale: 0.4, rotate: -25 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ duration: 1.1, delay: 1, ease: OUT }}
                >
                  &amp;
                </motion.span>
              )}
            </span>
          ))}
        </h1>

        <motion.div {...item(1.35)} className="mt-8 flex items-center gap-4 text-ink sm:gap-6">
          <span className="font-serif text-[clamp(2.5rem,10vw,4.5rem)] font-light leading-none">25</span>
          <span className="flex flex-col items-center border-x border-terracotta/40 px-4 sm:px-6">
            <span className="text-[10px] uppercase tracking-[0.4em] text-terracotta sm:text-xs">Juni</span>
            <span className="font-script text-2xl text-sage sm:text-3xl">Freitag</span>
          </span>
          <span className="font-serif text-[clamp(2.5rem,10vw,4.5rem)] font-light leading-none">27</span>
        </motion.div>

        <motion.p {...item(1.5)} className="mt-6 font-serif text-lg italic text-ink/80 sm:text-xl">
          Standesamt Nandlstadt
          <span className="block text-sm not-italic tracking-wide text-muted-foreground">85405 Nandlstadt</span>
        </motion.p>

        <motion.div {...item(1.65)} className="mt-7 flex gap-5 text-ink sm:gap-8" aria-label="Countdown">
          {["Tage", "Std", "Min", "Sek"].map((l, i) => (
            <div key={l} className="flex flex-col items-center">
              <span className="font-serif text-2xl tabular-nums sm:text-3xl">{cd ? String(cd[i]).padStart(2, "0") : "––"}</span>
              <span className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground">{l}</span>
            </div>
          ))}
        </motion.div>

        <motion.div {...item(1.8)} className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={ICS}
            download="anna-lena-matthias.ics"
            className="rounded-full bg-teal px-6 py-3 text-[10px] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-terracotta sm:text-xs"
          >
            In den Kalender
          </a>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=Standesamt+Nandlstadt,+85405+Nandlstadt"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-teal/40 px-6 py-3 text-[10px] uppercase tracking-[0.3em] text-teal transition-colors hover:border-terracotta hover:text-terracotta sm:text-xs"
          >
            Route
          </a>
        </motion.div>

        <Story />

        <motion.p {...item(2.3)} className="mt-8 font-script text-2xl text-terracotta/90 sm:text-3xl">
          Einladung folgt
        </motion.p>
        <motion.div {...item(2.45)}>
        <Button variant="link"
          onClick={onReplay}
          className="mt-4 text-[9px] uppercase tracking-[0.35em] text-muted-foreground underline-offset-4 hover:underline"
        >
          Nochmal öffnen
        </Button>
        </motion.div>
      </div>
    </motion.main>
  );
}

export function SaveTheDate() {
  const reduce = !!useReducedMotion();
  const [phase, setPhase] = useState<Phase>("closed");
  const [small, setSmall] = useState(false);
  useEffect(() => setSmall(window.innerWidth < 640), []);

  const open = () => {
    if (phase === "closed") setPhase(reduce ? "open" : "opening");
    else if (phase === "opening") setPhase("open");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative flex h-[100svh] items-center justify-center overflow-hidden"
        style={{ background: "var(--envelope-stage)" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {phase !== "open" && (
          reduce ? <Button variant="ghost" onClick={open} aria-label="Umschlag öffnen" className="absolute z-10 font-script text-4xl text-peach">Anna-Lena & Matthias</Button> :
          <Suspense fallback={null}><EnvelopeScene playing={phase === "opening"} onOpen={open} onReveal={() => setPhase("open")} /></Suspense>
        )}
        <AnimatePresence>
          {phase !== "open" && (
            <motion.div
              key="intro"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between py-[14svh]"
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
            >
              <motion.p
                className="font-script text-4xl text-peach sm:text-5xl"
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: phase === "closed" ? 1 : 0, y: 0 }}
                transition={{ duration: 1.2, ease: OUT }}
              >
                Für dich
              </motion.p>
              <motion.p
                className="text-[10px] uppercase tracking-[0.5em] text-cream/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: phase === "closed" ? [0.35, 0.9, 0.35] : 0 }}
                transition={phase === "closed" ? { duration: 2.6, repeat: Infinity, delay: 1.2 } : { duration: 0.3 }}
              >
                Siegel antippen
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {phase === "open" && (
          <>
            {!reduce && <Burst small={small} />}
            <Card onReplay={() => setPhase("closed")} />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
