import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  MotionConfig,
} from "motion/react";

const EASE = [0.76, 0, 0.24, 1] as const;
const OUT = [0.16, 1, 0.3, 1] as const;
const WEDDING = new Date("2027-09-04T14:00:00+02:00");

type Phase = "closed" | "seal" | "flap" | "rise" | "open";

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

function Seal({ phase }: { phase: Phase }) {
  const broken = phase !== "closed";
  const half = (side: -1 | 1) => (
    <motion.div
      className="absolute inset-0"
      style={{ clipPath: side < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)" }}
      animate={broken ? { x: [0, side * 3, side * 34], y: [0, -2, 70], rotate: [0, side * 6, side * 48], opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
      transition={broken ? { duration: 0.95, times: [0, 0.22, 1], ease: [0.32, 0, 0.67, 0], delay: 0.28 } : { duration: 0.3 }}
    >
      <div
        className="flex h-full w-full items-center justify-center rounded-full font-script text-2xl text-burgundy/70 shadow-[inset_0_-4px_8px_oklch(0.4_0.1_50/0.5),inset_0_3px_6px_oklch(0.95_0.08_80/0.6),0_6px_14px_-4px_oklch(0.2_0.05_30/0.6)] sm:text-3xl"
        style={{ background: "radial-gradient(circle at 35% 30%, oklch(0.86 0.1 80), oklch(0.66 0.12 60) 60%, oklch(0.52 0.11 50))" }}
      >
        A&T
      </div>
    </motion.div>
  );
  return (
    <motion.div
      className="absolute left-1/2 top-[52%] z-30 h-[19%] w-auto -translate-x-1/2 -translate-y-1/2"
      style={{ aspectRatio: "1" }}
      animate={broken ? { scale: [1, 0.86, 1.14, 1], rotate: [0, -4, 3, 0] } : { scale: 1, rotate: 0 }}
      transition={{ duration: 0.5, times: [0, 0.35, 0.7, 1], ease: "easeInOut" }}
    >
      {half(-1)}
      {half(1)}
    </motion.div>
  );
}

function Envelope({ phase, onOpen, reduce }: { phase: Phase; onOpen: () => void; reduce: boolean }) {
  // Tilt follows mouse or finger
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 120, damping: 14 });
  const shine = useTransform(mx, [-1, 1], ["20%", "80%"]);
  const track = (x: number, y: number) => {
    if (reduce || phase !== "closed") return;
    mx.set((x / window.innerWidth) * 2 - 1);
    my.set((y / window.innerHeight) * 2 - 1);
  };
  useEffect(() => {
    const m = (e: PointerEvent) => track(e.clientX, e.clientY);
    window.addEventListener("pointermove", m);
    return () => window.removeEventListener("pointermove", m);
  });
  useEffect(() => {
    if (phase !== "closed") {
      mx.set(0);
      my.set(0);
    }
  }, [phase, mx, my]);

  const flapOpen = phase === "flap" || phase === "rise" || phase === "open";
  const cardUp = phase === "rise" || phase === "open";

  return (
    <motion.div
      className="relative"
      style={{ perspective: 1400 }}
      animate={
        phase === "open"
          ? { y: "70vh", rotate: 7, scale: 0.92, opacity: 0, transition: { duration: 1, ease: [0.55, 0, 0.75, 0.2] } }
          : cardUp
            ? { y: "16%", scaleX: 1, scaleY: 1 }
            : phase === "seal"
              ? { y: 4, scaleX: [1, 1.035, 0.99, 1], scaleY: [1, 0.95, 1.02, 1] }
              : { y: 0, scaleX: 1, scaleY: 1 }
      }
      transition={phase === "seal" ? { duration: 0.55, times: [0, 0.35, 0.7, 1], ease: "easeInOut" } : { type: "spring", stiffness: 70, damping: 16, mass: 1 }}
    >
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={phase !== "closed"}
        aria-label="Umschlag öffnen"
        className="relative block w-[min(84vw,440px)] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-gold"
        style={{ aspectRatio: "1.45", rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        whileTap={phase === "closed" ? { scale: 0.97 } : {}}
        animate={phase === "closed" && !reduce ? { y: [0, -8, 0] } : { y: 0 }}
        transition={phase === "closed" ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
      >
        {/* shadow */}
        <div className="absolute -bottom-8 left-[8%] right-[8%] h-10 rounded-[50%] bg-ink/50 blur-2xl" />
        {/* back + liner */}
        <div className="absolute inset-0 overflow-hidden rounded-md bg-teal">
          <div className="absolute inset-[3%] rounded-sm bg-terracotta/90" style={{ clipPath: "polygon(0 0,100% 0,50% 56%)" }} />
        </div>
        {/* card */}
        <motion.div
          className="absolute inset-x-[6%] top-[6%] h-[88%] rounded-sm bg-cream shadow-md"
          animate={cardUp ? { y: "-64%", rotate: [0, -1.2, 0.4, 0] } : { y: "0%", rotate: 0 }}
          transition={{ y: { type: "spring", stiffness: 55, damping: 11, mass: 0.9 }, rotate: { duration: 1.3, ease: "easeInOut" } }}
          style={{ zIndex: cardUp ? 25 : 5 }}
        >
          <div className="flex h-full flex-col items-center justify-center gap-1 text-ink">
            <span className="text-[8px] uppercase tracking-[0.5em] text-terracotta sm:text-[10px]">Save the date</span>
            <span className="font-script text-3xl sm:text-4xl">Anna & Thisi</span>
            <span className="font-serif text-xs tracking-[0.3em] sm:text-sm">04 · 09 · 2027</span>
          </div>
        </motion.div>
        {/* front pocket */}
        <div className="absolute inset-0 z-10 overflow-hidden rounded-md">
          <div className="absolute inset-0 bg-teal brightness-110" style={{ clipPath: "polygon(0 0,52% 56%,0 100%)" }} />
          <div className="absolute inset-0 bg-teal brightness-110" style={{ clipPath: "polygon(100% 0,48% 56%,100% 100%)" }} />
          <div className="absolute inset-0 bg-teal brightness-125" style={{ clipPath: "polygon(0 100%,50% 48%,100% 100%)" }} />
          <motion.div
            className="absolute inset-0 opacity-30 mix-blend-overlay"
            style={{ background: useTransform(shine, (s) => `linear-gradient(115deg, transparent 20%, oklch(1 0 0 / 0.7) ${s}, transparent 80%)`) }}
          />
        </div>
        {/* flap */}
        <motion.div
          className="absolute inset-x-0 top-0 h-[58%] origin-top"
          style={{ transformStyle: "preserve-3d", zIndex: flapOpen ? 2 : 20 }}
          animate={{ rotateX: flapOpen ? 180 : 0 }}
          transition={flapOpen ? { type: "spring", stiffness: 60, damping: 9, mass: 0.8 } : { duration: 0.4, ease: EASE }}
        >
          <div
            className="absolute inset-0 bg-teal brightness-[1.18]"
            style={{ clipPath: "polygon(0 0,100% 0,50% 100%)", backfaceVisibility: "hidden" }}
          />
          <div
            className="absolute inset-0 bg-terracotta"
            style={{ clipPath: "polygon(0 0,100% 0,50% 100%)", backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}
          />
        </motion.div>
        <Seal phase={phase} />
      </motion.button>
    </motion.div>
  );
}

function Burst({ small }: { small: boolean }) {
  const [bits] = useState(() =>
    Array.from({ length: small ? 18 : 32 }, (_, i) => {
      const a = (i / (small ? 18 : 32)) * Math.PI * 2 + Math.random() * 0.4;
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
    "PRODID:-//AnnaThisi//DE",
    "BEGIN:VEVENT",
    "UID:anna-thisi-20270904",
    "DTSTART;VALUE=DATE:20270904",
    "DTEND;VALUE=DATE:20270905",
    "SUMMARY:Hochzeit Anna & Thisi",
    "LOCATION:Gasthaus Forster am See\\, Stauseestraße 1\\, 84174 Eching",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n"),
)}`;

function Card({ onReplay }: { onReplay: () => void }) {
  const cd = useCountdown();
  const item = (delay: number) => ({
    initial: { opacity: 0, y: 24, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1, delay, ease: OUT },
  });
  return (
    <motion.main
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-cream p-3 sm:p-6"
      initial={{ clipPath: "inset(26% 14% 40% 14% round 4px)", scale: 1.04 }}
      animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1 }}
      transition={{ duration: 1.25, ease: [0.83, 0, 0.17, 1] }}
    >
      <div className="relative flex min-h-full w-full max-w-3xl flex-col items-center justify-center border border-terracotta/30 px-5 py-8 text-center outline outline-1 outline-offset-[-10px] outline-terracotta/15 sm:px-10">
        <Sprig className="absolute left-2 top-2 w-14 -scale-x-100 rotate-180 text-sage sm:w-20" delay={0.9} />
        <Sprig className="absolute bottom-2 right-2 w-14 text-sage sm:w-20" delay={1.1} />

        <motion.p {...item(0.6)} className="text-[10px] uppercase tracking-[0.6em] text-terracotta sm:text-xs">
          Save the Date
        </motion.p>

        <h1 className="mt-6 font-serif font-light leading-[0.9] text-ink">
          {["Anna", "Thisi"].map((n, i) => (
            <span key={n} className="block">
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block text-[clamp(3rem,min(17vw,12vh),8rem)]"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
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
          <span className="font-serif text-[clamp(2.5rem,10vw,4.5rem)] font-light leading-none">04</span>
          <span className="flex flex-col items-center border-x border-terracotta/40 px-4 sm:px-6">
            <span className="text-[10px] uppercase tracking-[0.4em] text-terracotta sm:text-xs">September</span>
            <span className="font-script text-2xl text-sage sm:text-3xl">Samstag</span>
          </span>
          <span className="font-serif text-[clamp(2.5rem,10vw,4.5rem)] font-light leading-none">27</span>
        </motion.div>

        <motion.p {...item(1.5)} className="mt-6 font-serif text-lg italic text-ink/80 sm:text-xl">
          Gasthaus Forster am See
          <span className="block text-sm not-italic tracking-wide text-muted-foreground">Stauseestraße 1 · 84174 Eching</span>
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
            download="anna-thisi-hochzeit.ics"
            className="rounded-full bg-teal px-6 py-3 text-[10px] uppercase tracking-[0.3em] text-cream transition-colors hover:bg-terracotta sm:text-xs"
          >
            In den Kalender
          </a>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=Gasthaus+Forster+am+See,+Stauseestra%C3%9Fe+1,+84174+Eching"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-teal/40 px-6 py-3 text-[10px] uppercase tracking-[0.3em] text-teal transition-colors hover:border-terracotta hover:text-terracotta sm:text-xs"
          >
            Route
          </a>
        </motion.div>

        <motion.p {...item(2)} className="mt-8 font-script text-2xl text-terracotta/90 sm:text-3xl">
          Einladung folgt
        </motion.p>
        <motion.button
          {...item(2.2)}
          onClick={onReplay}
          className="mt-4 text-[9px] uppercase tracking-[0.35em] text-muted-foreground underline-offset-4 hover:underline"
        >
          Nochmal öffnen
        </motion.button>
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
    if (phase !== "closed") return;
    if (reduce) return setPhase("open");
    setPhase("seal");
    setTimeout(() => setPhase("flap"), 780);
    setTimeout(() => setPhase("rise"), 1520);
    setTimeout(() => setPhase("open"), 2750);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative flex h-[100svh] items-center justify-center overflow-hidden"
        style={{ background: "radial-gradient(ellipse at 50% 40%, oklch(0.38 0.1 22), oklch(0.2 0.04 25) 70%)" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        <AnimatePresence>
          {phase !== "open" && (
            <motion.div
              key="intro"
              className="flex flex-col items-center"
              exit={{ opacity: 0, transition: { duration: 0.8, delay: 0.3 } }}
            >
              <motion.p
                className="mb-10 font-script text-4xl text-peach sm:text-5xl"
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: phase === "closed" ? 1 : 0, y: 0 }}
                transition={{ duration: 1.2, ease: OUT }}
              >
                Für dich
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 60, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.4, ease: OUT, delay: 0.2 }}>
                <Envelope phase={phase} onOpen={open} reduce={reduce} />
              </motion.div>
              <motion.p
                className="mt-14 text-[10px] uppercase tracking-[0.5em] text-cream/60"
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
