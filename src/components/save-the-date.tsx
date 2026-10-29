import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  animate,
  cubicBezier,
  type MotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  MotionConfig,
} from "motion/react";

const EASE = [0.76, 0, 0.24, 1] as const;
const OUT = [0.16, 1, 0.3, 1] as const;
const WEDDING = new Date("2027-09-04T14:00:00+02:00");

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

type MV = MotionValue<number>;
const ANT = [0.45, 0, 0.55, 1] as const;

/* one timeline value t (seconds) drives every part -> zero React re-renders, GPU transforms only */
function useSeg(t: MV, input: number[], output: number[], ease?: any) {
  const toFn = (e: any) => (typeof e === "function" ? e : e === "linear" || !e ? (x: number) => x : cubicBezier(e[0], e[1], e[2], e[3]));
  const fns = ease === undefined ? undefined : Array.isArray(ease) && typeof ease[0] === "number" ? toFn(ease) : (ease as any[]).map(toFn);
  return useTransform(t, input, output, { clamp: true, ease: fns });
}

function SealHalf({ t, side }: { t: MV; side: -1 | 1 }) {
  const x = useSeg(t, [0.5, 0.62, 1.2], [0, side * 4, side * 46], [OUT, [0.4, 0, 0.8, 0.4]]);
  const y = useSeg(t, [0.5, 0.62, 1.2], [0, -6, 90], [OUT, [0.5, 0, 0.9, 0.5]]);
  const r = useSeg(t, [0.5, 1.2], [0, side * 70]);
  const o = useSeg(t, [0.95, 1.2], [1, 0]);
  return (
    <motion.div className="absolute inset-0" style={{ x, y, rotate: r, opacity: o, clipPath: side < 0 ? "polygon(0 0,52% 0,46% 40%,54% 62%,48% 100%,0 100%)" : "polygon(52% 0,100% 0,100% 100%,48% 100%,54% 62%,46% 40%)" }}>
      <div
        className="flex h-full w-full items-center justify-center rounded-full font-script text-2xl text-burgundy/80 sm:text-3xl"
        style={{
          background: "radial-gradient(circle at 34% 28%, oklch(0.9 0.09 82), oklch(0.68 0.12 62) 55%, oklch(0.48 0.11 48))",
          boxShadow: "inset 0 -4px 8px oklch(0.4 0.1 50/0.55), inset 0 3px 5px oklch(0.97 0.06 85/0.7), 0 1px 0 oklch(0.3 0.06 40/0.4)",
          textShadow: "0 1px 0 oklch(0.95 0.06 85/0.6), 0 -1px 0 oklch(0.35 0.08 40/0.5)",
        }}
      >
        A&T
      </div>
    </motion.div>
  );
}

function Seal({ t }: { t: MV }) {
  const scale = useSeg(t, [0, 0.3, 0.46, 0.56], [1, 0.84, 1.14, 1], [ANT, OUT, ANT]);
  const shadowO = useSeg(t, [0, 0.3, 0.5, 0.9], [0.55, 0.2, 0.6, 0]);
  const shadowS = useSeg(t, [0, 0.3, 0.46], [1, 0.8, 1.15]);
  return (
    <motion.div className="absolute left-1/2 top-[56%] z-30 aspect-square h-[20%] -translate-x-1/2 -translate-y-1/2" style={{ scale }}>
      <motion.div className="absolute inset-[6%] translate-y-[14%] rounded-full bg-ink blur-[5px]" style={{ opacity: shadowO, scale: shadowS }} />
      <SealHalf t={t} side={-1} />
      <SealHalf t={t} side={1} />
    </motion.div>
  );
}

function Envelope({ playing, reduce, onReveal }: { playing: boolean; reduce: boolean; onReveal: () => void }) {
  const t = useMotionValue(0);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [9, -9]), { stiffness: 110, damping: 16 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-12, 12]), { stiffness: 110, damping: 16 });

  useEffect(() => {
    if (reduce || playing || !window.matchMedia("(pointer: fine)").matches) return;
    const m = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", m, { passive: true });
    return () => window.removeEventListener("pointermove", m);
  }, [reduce, playing, mx, my]);

  useEffect(() => {
    if (!playing) return t.set(0);
    mx.set(0);
    my.set(0);
    let fired = false;
    const unsub = t.on("change", (v) => {
      if (!fired && v >= 2.6) {
        fired = true;
        onReveal();
      }
    });
    const c = animate(t, 3.1, { duration: 3.1, ease: "linear" });
    return () => {
      c.stop();
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  // anticipation -> release -> settle -> sink while card rises -> fall away
  const envScale = useSeg(t, [0, 0.35, 0.62, 0.95], [1, 0.955, 1.035, 1], [ANT, OUT, ANT]);
  const envY = useSeg(t, [0, 0.35, 0.62, 1.0, 1.9, 2.25, 2.9], [0, 8, -16, -4, 40, 40, 420], [ANT, OUT, ANT, ANT, "linear", [0.55, 0, 0.8, 0.3]]);
  const tilt = useSeg(t, [0, 0.35, 0.62, 1.0], [0, 9, -5, 0], [ANT, OUT, ANT]);
  const rotX = useTransform(() => rx.get() + tilt.get());
  const envRot = useSeg(t, [2.25, 2.9], [0, 9]);
  const shadowS = useSeg(t, [0, 0.35, 0.62, 1.0, 2.25, 2.9], [1, 1.06, 0.82, 1, 1, 1.4]);
  const shadowO = useSeg(t, [0, 0.35, 0.62, 1.0, 2.25, 2.7], [0.55, 0.7, 0.3, 0.55, 0.55, 0]);
  const bodyO = useSeg(t, [2.35, 2.8], [1, 0]);

  // flap: fast swing, overshoot, settle
  const flap = useSeg(t, [0.6, 1.18, 1.42, 1.62], [0, 194, 174, 180], [[0.55, 0, 0.25, 1], ANT, ANT]);
  const flapZ = useTransform(flap, (a) => (a > 90 ? 2 : 20));
  const flapFrontShade = useTransform(flap, [0, 90], [0, 0.5]);
  const flapBackShade = useTransform(flap, [90, 180], [0.55, 0]);

  // card: rises with follow-through, then zooms toward viewer
  const cardY = useSeg(t, [1.25, 1.95, 2.2, 2.95], [0, -74, -66, -40], [[0.3, 0, 0.2, 1], ANT, ANT]);
  const cardYp = useTransform(cardY, (v) => `${v}%`);
  const cardR = useSeg(t, [1.3, 1.75, 2.15], [0, -1.6, 0], [ANT, ANT]);
  const cardS = useSeg(t, [2.2, 2.95], [1, 2.6], [[0.6, 0, 0.2, 1]]);
  const cardZ = useTransform(t, (v) => (v > 1.4 ? 25 : 5));
  const cardShadowO = useSeg(t, [1.3, 1.9, 2.4], [0, 0.45, 0]);
  const pocketShade = useSeg(t, [1.25, 1.8], [0, 0.35]);

  const shine = useTransform(() => 20 + (mx.get() + 1) * 30 + Math.min(t.get(), 0.7) * 60);
  const shineBg = useTransform(shine, (s) => `linear-gradient(115deg, transparent ${s - 25}%, oklch(1 0 0 / 0.55) ${s}%, transparent ${s + 25}%)`);

  return (
    <motion.div className="relative" style={{ perspective: 1200, y: envY, rotate: envRot }}>
      <motion.div className="pointer-events-none absolute -bottom-10 left-[6%] right-[6%] h-12 rounded-[50%] bg-ink blur-2xl" style={{ scale: shadowS, opacity: shadowO }} />
      <motion.button
        type="button"
        onClick={() => !playing && onReveal()}
        disabled={playing}
        aria-label="Umschlag öffnen"
        className="relative block w-[min(84vw,440px)] cursor-pointer outline-none [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-gold"
        style={{ aspectRatio: "1.45", rotateX: rotX, rotateY: ry, scale: envScale, willChange: "transform" }}
      >
        <motion.div className="absolute inset-0" style={{ opacity: bodyO }}>
          {/* back + liner */}
          <div className="absolute inset-0 overflow-hidden rounded-md bg-teal shadow-[0_2px_0_oklch(0.25_0.04_210)]">
            <div className="absolute inset-[3%] rounded-sm bg-terracotta" style={{ clipPath: "polygon(0 0,100% 0,50% 56%)" }} />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/50 to-transparent" />
          </div>
        </motion.div>

        {/* card */}
        <motion.div
          className="absolute inset-x-[6%] top-[6%] h-[88%] origin-center rounded-sm bg-cream"
          style={{ y: cardYp, rotate: cardR, scale: cardS, zIndex: cardZ, boxShadow: "0 10px 24px -10px oklch(0.2 0.04 30 / 0.6)" }}
        >
          <div className="flex h-full flex-col items-center justify-center gap-1 text-ink">
            <span className="text-[8px] uppercase tracking-[0.5em] text-terracotta sm:text-[10px]">Save the date</span>
            <span className="font-script text-3xl sm:text-4xl">Anna & Thisi</span>
            <span className="font-serif text-xs tracking-[0.3em] sm:text-sm">04 · 09 · 2027</span>
          </div>
        </motion.div>

        <motion.div className="absolute inset-0 z-10" style={{ opacity: bodyO }}>
          <div className="absolute inset-0 overflow-hidden rounded-md">
            <div className="absolute inset-0 bg-teal brightness-110" style={{ clipPath: "polygon(0 0,52% 56%,0 100%)" }} />
            <div className="absolute inset-0 bg-teal brightness-105" style={{ clipPath: "polygon(100% 0,48% 56%,100% 100%)" }} />
            <div className="absolute inset-0 bg-teal brightness-125" style={{ clipPath: "polygon(0 100%,50% 48%,100% 100%)" }} />
            {/* card casts contact shadow into the pocket */}
            <motion.div className="absolute inset-x-[8%] top-0 h-[30%] bg-gradient-to-b from-ink to-transparent" style={{ opacity: cardShadowO }} />
            <motion.div className="absolute inset-0 bg-ink" style={{ opacity: pocketShade }} />
            <motion.div className="absolute inset-0 opacity-40 mix-blend-overlay" style={{ background: shineBg }} />
          </div>
        </motion.div>

        {/* flap */}
        <motion.div className="absolute inset-x-0 top-0 h-[58%] origin-top [transform-style:preserve-3d]" style={{ rotateX: flap, zIndex: flapZ, opacity: bodyO }}>
          <div className="absolute inset-0 [backface-visibility:hidden]" style={{ clipPath: "polygon(0 0,100% 0,50% 100%)" }}>
            <div className="absolute inset-0 bg-teal brightness-[1.18]" />
            <motion.div className="absolute inset-0" style={{ background: shineBg, opacity: 0.35, mixBlendMode: "overlay" }} />
            <motion.div className="absolute inset-0 bg-ink" style={{ opacity: flapFrontShade }} />
          </div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateX(180deg)]" style={{ clipPath: "polygon(0 0,100% 0,50% 100%)" }}>
            <div className="absolute inset-0 bg-terracotta" />
            <motion.div className="absolute inset-0 bg-ink" style={{ opacity: flapBackShade }} />
          </div>
        </motion.div>
        <motion.div style={{ opacity: bodyO }}>
          <Seal t={t} />
        </motion.div>
      </motion.button>
    </motion.div>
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
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, delay, ease: OUT },
  });
  return (
    <motion.main
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-cream p-3 sm:p-6"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease: OUT }}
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
    if (phase === "closed") setPhase(reduce ? "open" : "opening");
    else if (phase === "opening") setPhase("open");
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
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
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
                <Envelope playing={phase === "opening"} onReveal={open} reduce={reduce} />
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
