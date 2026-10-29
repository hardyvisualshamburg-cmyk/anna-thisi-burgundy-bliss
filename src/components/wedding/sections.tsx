import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionTemplate,
} from "motion/react";
import heroImg from "@/assets/hero.jpg";
import dinnerImg from "@/assets/dinner.jpg";
import bouquetImg from "@/assets/bouquet.jpg";
import { EASE, EASE_OUT, FadeUp, Magnetic, Petals, RevealText, scrollToId } from "./fx";

const WEDDING = new Date("2027-09-04T14:00:00+02:00");

const NAV = [
  ["story", "Geschichte"],
  ["ablauf", "Ablauf"],
  ["location", "Location"],
  ["farben", "Dresscode"],
  ["rsvp", "Zusage"],
] as const;

/* ───────────── NAV ───────────── */
export function Nav() {
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => scrollY.on("change", (v) => setScrolled(v > 80)), [scrollY]);
  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), open ? 500 : 0);
  };
  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 md:px-10"
        animate={{
          backgroundColor: scrolled ? "oklch(0.95 0.017 75 / 0.75)" : "oklch(0.95 0.017 75 / 0)",
          backdropFilter: scrolled ? "blur(14px)" : "blur(0px)",
          color: scrolled || open ? "var(--ink)" : "var(--cream)",
        }}
        transition={{ duration: 0.5 }}
      >
        <button onClick={() => scrollToId("top")} className="font-script text-3xl leading-none">
          A<span className="text-terracotta">&</span>T
        </button>
        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map(([id, label]) => (
            <button
              key={id}
              onClick={() => go(id)}
              className="group relative text-[11px] uppercase tracking-[0.3em]"
            >
              {label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
            </button>
          ))}
        </nav>
        <button
          aria-label="Menü"
          onClick={() => setOpen((o) => !o)}
          className="relative z-50 flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <motion.span className="block h-px w-7 bg-current" animate={{ rotate: open ? 45 : 0, y: open ? 3.5 : 0 }} />
          <motion.span className="block h-px w-7 bg-current" animate={{ rotate: open ? -45 : 0, y: open ? -3.5 : 0 }} />
        </button>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-center bg-cream px-8"
            initial={{ clipPath: "circle(0% at 95% 4%)" }}
            animate={{ clipPath: "circle(150% at 95% 4%)" }}
            exit={{ clipPath: "circle(0% at 95% 4%)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            {NAV.map(([id, label], i) => (
              <motion.button
                key={id}
                onClick={() => go(id)}
                className="flex items-baseline gap-4 border-b border-border py-4 text-left font-serif text-5xl font-light text-ink"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.07, duration: 0.7, ease: EASE_OUT }}
              >
                <span className="font-sans text-xs text-terracotta">0{i + 1}</span>
                {label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────────── HERO ───────────── */
export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.35]);
  const yText = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const inset = useTransform(scrollYProgress, [0, 1], [0, 24]);

  // Pointer / touch parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const imgX = useTransform(sx, (v) => v * -24);
  const imgY = useTransform(sy, (v) => v * -24);
  const txtX = useTransform(sx, (v) => v * 18);
  const txtY = useTransform(sy, (v) => v * 12);
  const glowX = useTransform(sx, (v) => `${50 + v * 30}%`);
  const glowY = useTransform(sy, (v) => `${40 + v * 30}%`);
  const glow = useMotionTemplate`radial-gradient(600px circle at ${glowX} ${glowY}, oklch(0.77 0.08 50 / 0.35), transparent 60%)`;

  const onMove = (x: number, y: number) => {
    mx.set((x / window.innerWidth) * 2 - 1);
    my.set((y / window.innerHeight) * 2 - 1);
  };

  const names = ["Anna", "Thisi"];

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[100svh] min-h-[600px]"
      onPointerMove={(e) => onMove(e.clientX, e.clientY)}
      onTouchMove={(e) => onMove(e.touches[0]?.clientX ?? 0, e.touches[0]?.clientY ?? 0)}
    >
      <motion.div
        className="absolute overflow-hidden"
        style={{ top: inset, left: inset, right: inset, bottom: inset, borderRadius: radius }}
      >
        <motion.img
          src={heroImg}
          alt="Blumenbogen mit Terrakotta-Stoffen am See bei Sonnenuntergang"
          width={1920}
          height={1280}
          className="absolute inset-[-4%] h-[108%] w-[108%] object-cover"
          style={{ scale, x: imgX, y: imgY }}
          initial={{ filter: "blur(20px) brightness(0.6)" }}
          animate={ready ? { filter: "blur(0px) brightness(1)" } : {}}
          transition={{ duration: 2, ease: EASE_OUT }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/20 to-ink/70" />
        <motion.div className="absolute inset-0 mix-blend-soft-light" style={{ background: glow }} />
      </motion.div>

      <motion.div
        className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center text-cream"
        style={{ y: yText, opacity: fade }}
      >
        <motion.div style={{ x: txtX, y: txtY }} className="flex flex-col items-center">
          <motion.p
            className="mb-6 text-[10px] uppercase tracking-[0.5em] text-peach md:text-xs"
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3, duration: 1, ease: EASE_OUT }}
          >
            Wir heiraten
          </motion.p>
          <h1 className="font-serif font-light leading-[0.85]">
            {names.map((n, ni) => (
              <span key={n} className="block overflow-hidden pb-[0.08em]">
                <span className="flex justify-center">
                  {n.split("").map((ch, i) => (
                    <motion.span
                      key={i}
                      className="inline-block text-[22vw] md:text-[12rem]"
                      initial={{ y: "110%", rotateX: -80, opacity: 0 }}
                      animate={ready ? { y: "0%", rotateX: 0, opacity: 1 } : {}}
                      transition={{ delay: 0.4 + ni * 0.35 + i * 0.06, duration: 1.3, ease: EASE_OUT }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                </span>
                {ni === 0 && (
                  <motion.span
                    className="-my-2 block font-script text-7xl leading-none text-peach md:-my-4 md:text-9xl"
                    initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                    animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}}
                    transition={{ delay: 0.9, duration: 1.2, ease: EASE_OUT }}
                  >
                    &amp;
                  </motion.span>
                )}
              </span>
            ))}
          </h1>
          <motion.div
            className="mt-10 flex items-center gap-4 text-xs uppercase tracking-[0.4em] md:text-sm"
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : {}}
            transition={{ delay: 1.6, duration: 1.2 }}
          >
            <motion.span
              className="h-px w-10 bg-peach md:w-16"
              initial={{ scaleX: 0 }}
              animate={ready ? { scaleX: 1 } : {}}
              transition={{ delay: 1.7, duration: 1, ease: EASE }}
            />
            04. September 2027
            <motion.span
              className="h-px w-10 bg-peach md:w-16"
              initial={{ scaleX: 0 }}
              animate={ready ? { scaleX: 1 } : {}}
              transition={{ delay: 1.7, duration: 1, ease: EASE }}
            />
          </motion.div>
          <motion.p
            className="mt-3 font-serif text-lg italic text-cream/80 md:text-xl"
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : {}}
            transition={{ delay: 1.9, duration: 1.2 }}
          >
            Gasthaus Forster am See · Eching
          </motion.p>
        </motion.div>
      </motion.div>

      <motion.button
        onClick={() => scrollToId("countdown")}
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-cream/80"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 2.3 }}
      >
        Scrollen
        <span className="relative h-12 w-px overflow-hidden bg-cream/30">
          <motion.span
            className="absolute left-0 top-0 h-1/2 w-full bg-cream"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: EASE }}
          />
        </span>
      </motion.button>
    </section>
  );
}

/* ───────────── COUNTDOWN ───────────── */
function Digit({ value, label }: { value: number; label: string }) {
  const str = String(value).padStart(2, "0");
  return (
    <div className="flex flex-col items-center">
      <div className="flex font-serif text-6xl font-light tabular-nums text-ink md:text-8xl">
        {str.split("").map((d, i) => (
          <span key={i} className="relative inline-block h-[1em] w-[0.6em] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={d}
                className="absolute inset-0 flex items-center justify-center"
                initial={{ y: "100%", filter: "blur(6px)" }}
                animate={{ y: "0%", filter: "blur(0px)" }}
                exit={{ y: "-100%", filter: "blur(6px)" }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
              >
                {d}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </div>
      <span className="mt-2 text-[10px] uppercase tracking-[0.35em] text-muted-foreground">{label}</span>
    </div>
  );
}

export function Countdown() {
  const [t, setT] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, WEDDING.getTime() - Date.now());
      setT({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const v = t ?? { d: 0, h: 0, m: 0, s: 0 };
  return (
    <section id="countdown" className="relative overflow-hidden px-5 py-28 md:py-40">
      <div className="mx-auto max-w-5xl text-center">
        <FadeUp>
          <p className="font-script text-4xl text-terracotta md:text-5xl">Noch</p>
        </FadeUp>
        <div className="mt-8 grid grid-cols-2 gap-y-10 md:grid-cols-4">
          <Digit value={Math.min(v.d, 999)} label="Tage" />
          <Digit value={v.h} label="Stunden" />
          <Digit value={v.m} label="Minuten" />
          <Digit value={v.s} label="Sekunden" />
        </div>
        <FadeUp delay={0.2}>
          <p className="mx-auto mt-14 max-w-xl font-serif text-2xl font-light italic leading-relaxed text-muted-foreground md:text-3xl">
            „Different places, same souls."
          </p>
        </FadeUp>
      </div>
      <Marquee />
    </section>
  );
}

function Marquee() {
  const words = ["Liebe", "Anna & Thisi", "04.09.2027", "Forster am See", "Für immer"];
  const row = [...words, ...words, ...words, ...words];
  return (
    <div className="mt-24 -rotate-2 bg-teal py-5 text-cream">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-serif text-3xl italic md:text-5xl">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10">
            {w} <span className="text-peach">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────── STORY (pinned horizontal) ───────────── */
const STORY = [
  { year: "Kapitel I", title: "Das erste Hallo", text: "Ein Blick, ein Lächeln – und plötzlich war die Welt ein bisschen wärmer.", img: bouquetImg },
  { year: "Kapitel II", title: "Gemeinsame Wege", text: "Abenteuer, Alltag und unzählige Abende, an denen die Zeit einfach stehen blieb.", img: dinnerImg },
  { year: "Kapitel III", title: "Die Frage", text: "Eine Frage, ein Ja – und der Beginn unseres schönsten Kapitels.", img: heroImg },
];

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <section id="story" ref={ref} className="relative h-[400vh] bg-ink text-cream">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="flex items-end justify-between px-5 pt-24 md:px-12">
          <RevealText as="h2" text="Unsere Geschichte" className="font-serif text-5xl font-light md:text-7xl" />
          <span className="hidden text-[10px] uppercase tracking-[0.4em] text-taupe md:block">Scrollen →</span>
        </div>
        <div className="relative flex flex-1 items-center">
          <motion.div style={{ x }} className="flex w-max shrink-0">
            <div className="flex w-screen shrink-0 items-center px-5 md:px-12">
              <p className="max-w-2xl font-serif text-3xl font-light leading-snug md:text-6xl">
                Zwei Menschen, <em className="text-peach">eine Geschichte</em> – und ganz viele Kapitel, die noch
                geschrieben werden.
              </p>
            </div>
            {STORY.map((s, i) => (
              <StoryCard key={i} {...s} index={i} progress={scrollYProgress} />
            ))}
          </motion.div>
        </div>
        <div className="mx-5 mb-8 h-px bg-cream/15 md:mx-12">
          <motion.div className="h-full origin-left bg-peach" style={{ scaleX: progress }} />
        </div>
      </div>
    </section>
  );
}

function StoryCard({
  year,
  title,
  text,
  img,
  index,
  progress,
}: (typeof STORY)[number] & { index: number; progress: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const start = (index + 0.5) / 4;
  const imgX = useTransform(progress, [start - 0.25, start + 0.25], ["-15%", "15%"]);
  const rot = useTransform(progress, [start - 0.25, start, start + 0.25], [6, 0, -6]);
  return (
    <div className="flex w-screen shrink-0 items-center justify-center px-5 md:px-10">
      <div className="grid w-full max-w-5xl items-center gap-6 md:grid-cols-2 md:gap-12">
        <motion.div
          style={{ rotate: rot }}
          className="relative aspect-[4/5] max-h-[50svh] w-full overflow-hidden rounded-t-full md:max-h-[65svh]"
        >
          <motion.img
            src={img}
            alt={title}
            loading="lazy"
            width={1280}
            height={1600}
            className="absolute inset-0 h-full w-[130%] max-w-none object-cover"
            style={{ x: imgX, left: "-15%" }}
          />
        </motion.div>
        <div>
          <p className="font-script text-3xl text-peach md:text-4xl">{year}</p>
          <h3 className="mt-2 font-serif text-4xl font-light md:text-6xl">{title}</h3>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/70 md:text-base">{text}</p>
        </div>
      </div>
    </div>
  );
}

/* ───────────── SCHEDULE ───────────── */
const SCHEDULE = [
  { time: "14:00", title: "Ankommen", text: "Sektempfang & erste Umarmungen am Seeufer." },
  { time: "15:00", title: "Freie Trauung", text: "Unter dem Blumenbogen mit Blick auf den Stausee." },
  { time: "16:00", title: "Kaffee & Kuchen", text: "Anstoßen, Gratulieren, Fotos im goldenen Licht." },
  { time: "18:30", title: "Dinner", text: "An der langen Tafel – gutes Essen, gute Gesellschaft." },
  { time: "21:00", title: "Party", text: "Tanzen bis die Kerzen heruntergebrannt sind." },
];

export function Schedule() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });
  return (
    <section id="ablauf" className="relative px-5 py-28 md:py-40">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <FadeUp>
            <p className="font-script text-4xl text-terracotta md:text-5xl">Der große Tag</p>
          </FadeUp>
          <RevealText as="h2" text="Tagesablauf" className="mt-2 font-serif text-5xl font-light md:text-7xl" />
        </div>
        <div ref={ref} className="relative mt-20">
          <div className="absolute bottom-0 left-[22px] top-0 w-px bg-border md:left-1/2" />
          <motion.div
            className="absolute bottom-0 left-[22px] top-0 w-px origin-top bg-terracotta md:left-1/2"
            style={{ scaleY: line }}
          />
          {SCHEDULE.map((s, i) => (
            <ScheduleItem key={i} {...s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ScheduleItem({ time, title, text, index }: (typeof SCHEDULE)[number] & { index: number }) {
  const left = index % 2 === 0;
  return (
    <div className="relative mb-16 grid grid-cols-[44px_1fr] items-center md:grid-cols-2 md:gap-16">
      <motion.div
        className="absolute left-[22px] top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-terracotta bg-cream md:left-1/2"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-30% 0px" }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      >
        <motion.span
          className="absolute inset-1 rounded-full bg-terracotta"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: "-30% 0px" }}
          transition={{ delay: 0.3, duration: 0.5 }}
        />
      </motion.div>
      <motion.div
        className={`col-start-2 ${left ? "md:col-start-1 md:text-right" : "md:col-start-2"}`}
        initial={{ opacity: 0, x: left ? -60 : 60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-20% 0px" }}
        transition={{ duration: 1, ease: EASE_OUT }}
      >
        <p className="font-serif text-5xl font-light text-terracotta md:text-6xl">{time}</p>
        <h3 className="mt-1 text-xs uppercase tracking-[0.35em]">{title}</h3>
        <p className="mt-3 font-serif text-xl italic text-muted-foreground">{text}</p>
      </motion.div>
    </div>
  );
}

/* ───────────── LOCATION ───────────── */
export function Location() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const clip = useTransform(scrollYProgress, [0.05, 0.4], ["inset(18% 18% 18% 18% round 400px)", "inset(0% 0% 0% 0% round 24px)"]);
  return (
    <section id="location" ref={ref} className="relative px-5 py-28 md:px-12 md:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-[1.2fr_1fr] md:gap-20">
        <motion.div className="relative aspect-[4/5] overflow-hidden md:aspect-[5/6]" style={{ clipPath: clip }}>
          <motion.img
            src={dinnerImg}
            alt="Festlich gedeckte Tafel unter Lichterketten"
            loading="lazy"
            width={1280}
            height={1600}
            className="absolute inset-0 h-[124%] w-full object-cover"
            style={{ y, top: "-12%" }}
          />
        </motion.div>
        <div>
          <FadeUp>
            <p className="font-script text-4xl text-terracotta md:text-5xl">Wo wir feiern</p>
          </FadeUp>
          <RevealText as="h2" text="Gasthaus Forster am See" className="mt-2 font-serif text-5xl font-light leading-none md:text-7xl" />
          <FadeUp delay={0.2}>
            <p className="mt-8 text-[11px] uppercase tracking-[0.35em] text-muted-foreground">Adresse</p>
            <p className="mt-2 font-serif text-2xl">
              Stauseestraße 1<br />84174 Eching
            </p>
            <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
              Direkt am Ufer des Echinger Stausees – mit Blick aufs Wasser, Biergarten unter alten Bäumen und Licht,
              das abends golden wird. Parkplätze sind direkt vor Ort.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Magnetic>
                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=Gasthaus+Forster+am+See,+Stauseestra%C3%9Fe+1,+84174+Eching"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-3 rounded-full bg-teal px-7 py-4 text-xs uppercase tracking-[0.3em] text-cream transition-colors hover:bg-terracotta"
                >
                  Route planen →
                </a>
              </Magnetic>
            </div>
          </FadeUp>
        </div>
      </div>
      <FadeUp className="mx-auto mt-16 max-w-7xl">
        <div className="overflow-hidden rounded-3xl border border-border">
          <iframe
            title="Karte Gasthaus Forster am See"
            src="https://www.google.com/maps?q=Gasthaus+Forster+am+See,+Stauseestra%C3%9Fe+1,+84174+Eching&output=embed"
            className="h-[320px] w-full grayscale-[60%] sepia-[25%] md:h-[420px]"
            loading="lazy"
          />
        </div>
      </FadeUp>
    </section>
  );
}

/* ───────────── PALETTE / DRESSCODE ───────────── */
const COLORS = [
  { name: "Terracotta", cls: "bg-terracotta" },
  { name: "Dusty Teal", cls: "bg-teal" },
  { name: "Blush Peach", cls: "bg-peach" },
  { name: "Sage Green", cls: "bg-sage" },
  { name: "Warm Taupe", cls: "bg-taupe" },
  { name: "Dusty Rose", cls: "bg-rose" },
];

export function Palette() {
  const area = useRef<HTMLDivElement>(null);
  return (
    <section id="farben" className="relative overflow-hidden bg-muted px-5 py-28 md:py-40">
      <div className="mx-auto max-w-6xl text-center">
        <FadeUp>
          <p className="font-script text-4xl text-terracotta md:text-5xl">Dresscode</p>
        </FadeUp>
        <RevealText as="h2" text="Unsere Hochzeitsfarben" className="mt-2 font-serif text-5xl font-light md:text-7xl" />
        <FadeUp delay={0.2}>
          <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
            Festlich & natürlich. Wir freuen uns, wenn ihr euch von unserer Palette inspirieren lasst –
            Weiß und Creme bleiben der Braut vorbehalten.
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.35em] text-terracotta">
            Tipp: Zieh die Farbtupfer herum
          </p>
        </FadeUp>
        <div ref={area} className="relative mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-6 md:grid-cols-3 md:gap-10">
          {COLORS.map((c, i) => (
            <motion.div
              key={c.name}
              drag
              dragConstraints={area}
              dragElastic={0.25}
              dragTransition={{ bounceStiffness: 300, bounceDamping: 15 }}
              whileDrag={{ scale: 1.12, rotate: (i % 2 ? 1 : -1) * 8, zIndex: 20 }}
              whileHover={{ y: -8 }}
              initial={{ opacity: 0, y: 60, rotate: (i % 2 ? 1 : -1) * 10 }}
              whileInView={{ opacity: 1, y: 0, rotate: (i % 3 - 1) * 3 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.9, ease: EASE_OUT }}
              className="relative cursor-grab touch-none select-none active:cursor-grabbing"
              data-cursor
            >
              <div
                className={`${c.cls} aspect-square w-full shadow-[0_30px_60px_-30px_oklch(0.24_0.025_40/0.5)]`}
                style={{ borderRadius: ["60% 40% 55% 45% / 50% 60% 40% 50%", "45% 55% 40% 60% / 55% 45% 60% 40%", "50% 50% 60% 40% / 40% 60% 50% 50%"][i % 3] }}
              />
              <p className="mt-4 font-serif text-xl italic">{c.name}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── GALLERY (drag carousel) ───────────── */
export function Gallery() {
  const track = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [limit, setLimit] = useState(0);
  useEffect(() => {
    const calc = () => {
      if (track.current && wrap.current) setLimit(track.current.scrollWidth - wrap.current.offsetWidth);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  const imgs = [heroImg, bouquetImg, dinnerImg, bouquetImg, heroImg, dinnerImg];
  const caps = ["Der Bogen", "Die Blumen", "Die Tafel", "Die Details", "Der See", "Der Abend"];
  return (
    <section className="relative py-28 md:py-40">
      <div className="mb-12 flex items-end justify-between px-5 md:px-12">
        <RevealText as="h2" text="Vorfreude" className="font-serif text-5xl font-light md:text-7xl" />
        <span className="text-[10px] uppercase tracking-[0.35em] text-muted-foreground">← Ziehen →</span>
      </div>
      <div ref={wrap} className="overflow-hidden px-5 md:px-12">
        <motion.div
          ref={track}
          drag="x"
          dragConstraints={{ left: -limit, right: 0 }}
          dragElastic={0.12}
          className="flex w-max cursor-grab gap-5 active:cursor-grabbing md:gap-8"
          data-cursor
        >
          {imgs.map((src, i) => (
            <motion.figure
              key={i}
              className="group relative h-[55svh] w-[72vw] shrink-0 overflow-hidden rounded-2xl md:h-[70vh] md:w-[30vw]"
              initial={{ opacity: 0, y: 80 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 1, ease: EASE_OUT }}
            >
              <img
                src={src}
                alt={caps[i]}
                loading="lazy"
                draggable={false}
                className="pointer-events-none h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-6 font-serif text-2xl italic text-cream">
                {caps[i]}
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────── RSVP ───────────── */
export function Rsvp() {
  const [attending, setAttending] = useState<"ja" | "nein" | null>(null);
  const [guests, setGuests] = useState(1);
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };
  const input =
    "w-full border-0 border-b border-cream/30 bg-transparent py-3 font-serif text-2xl text-cream placeholder:text-cream/40 focus:border-peach focus:outline-none transition-colors";
  return (
    <section id="rsvp" className="relative overflow-hidden bg-teal px-5 py-28 text-cream md:py-40">
      <Petals count={18} />
      <div className="relative mx-auto max-w-2xl">
        <div className="text-center">
          <FadeUp>
            <p className="font-script text-4xl text-peach md:text-5xl">Seid ihr dabei?</p>
          </FadeUp>
          <RevealText as="h2" text="Zusage" className="mt-2 font-serif text-6xl font-light md:text-8xl" />
          <FadeUp delay={0.15}>
            <p className="mt-4 text-cream/70">Bitte gebt uns bis zum 01. Juni 2027 Bescheid.</p>
          </FadeUp>
        </div>
        <AnimatePresence mode="wait">
          {!sent ? (
            <motion.form
              key="form"
              onSubmit={submit}
              className="mt-14 space-y-8"
              exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              transition={{ duration: 0.6 }}
            >
              <FadeUp>
                <input required placeholder="Euer Name" className={input} />
              </FadeUp>
              <FadeUp delay={0.05}>
                <div className="grid grid-cols-2 gap-4">
                  {(["ja", "nein"] as const).map((v) => (
                    <button
                      type="button"
                      key={v}
                      onClick={() => setAttending(v)}
                      className="relative overflow-hidden rounded-full border border-cream/30 py-4 text-xs uppercase tracking-[0.3em]"
                    >
                      {attending === v && (
                        <motion.span
                          layoutId="att"
                          className="absolute inset-0 rounded-full bg-peach"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}
                      <span className={`relative ${attending === v ? "text-ink" : ""}`}>
                        {v === "ja" ? "Wir kommen gern" : "Leider nicht"}
                      </span>
                    </button>
                  ))}
                </div>
              </FadeUp>
              <AnimatePresence>
                {attending === "ja" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: EASE_OUT }}
                    className="space-y-8 overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-cream/30 py-3">
                      <span className="font-serif text-2xl">Anzahl Personen</span>
                      <div className="flex items-center gap-5">
                        <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="h-10 w-10 rounded-full border border-cream/30 text-xl">−</button>
                        <span className="relative w-6 overflow-hidden text-center font-serif text-3xl">
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span key={guests} className="block" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
                              {guests}
                            </motion.span>
                          </AnimatePresence>
                        </span>
                        <button type="button" onClick={() => setGuests((g) => Math.min(8, g + 1))} className="h-10 w-10 rounded-full border border-cream/30 text-xl">+</button>
                      </div>
                    </div>
                    <input placeholder="Unverträglichkeiten / Ernährung" className={input} />
                  </motion.div>
                )}
              </AnimatePresence>
              <FadeUp delay={0.1}>
                <textarea rows={2} placeholder="Eine Nachricht an uns (optional)" className={`${input} resize-none`} />
              </FadeUp>
              <div className="pt-4 text-center">
                <Magnetic>
                  <button
                    type="submit"
                    disabled={!attending}
                    className="group relative overflow-hidden rounded-full bg-cream px-12 py-5 text-xs uppercase tracking-[0.35em] text-ink disabled:opacity-40"
                  >
                    <span className="absolute inset-0 origin-bottom scale-y-0 bg-terracotta transition-transform duration-500 group-hover:scale-y-100" />
                    <span className="relative transition-colors duration-500 group-hover:text-cream">Absenden</span>
                  </button>
                </Magnetic>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="thanks"
              className="mt-14 text-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: EASE_OUT }}
            >
              <svg viewBox="0 0 100 90" className="mx-auto h-24 w-24 text-peach">
                <motion.path
                  d="M50 82 C20 60 5 42 12 24 C18 8 40 6 50 24 C60 6 82 8 88 24 C95 42 80 60 50 82 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.6, ease: EASE }}
                />
              </svg>
              <p className="mt-6 font-script text-5xl text-peach">Danke!</p>
              <p className="mt-3 font-serif text-2xl italic">
                {attending === "ja" ? "Wir freuen uns riesig auf euch." : "Schade – wir denken an euch."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ───────────── FAQ ───────────── */
const FAQ = [
  ["Dürfen Kinder mitkommen?", "Wir lieben eure Kleinen – gebt sie bei der Zusage einfach mit an."],
  ["Gibt es Übernachtungsmöglichkeiten?", "In Eching und Landshut gibt es mehrere Hotels. Wir senden euch gern Empfehlungen."],
  ["Was wünscht ihr euch?", "Eure Anwesenheit ist das größte Geschenk. Wer möchte, darf zu unserer Hochzeitsreise beitragen."],
  ["Wie komme ich nach Hause?", "Ab Mitternacht organisieren wir einen Shuttle zurück nach Landshut."],
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="px-5 py-28 md:py-40">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <FadeUp>
            <p className="font-script text-4xl text-terracotta md:text-5xl">Gut zu wissen</p>
          </FadeUp>
          <RevealText as="h2" text="Fragen & Antworten" className="mt-2 font-serif text-5xl font-light md:text-7xl" />
        </div>
        <div className="mt-14">
          {FAQ.map(([q, a], i) => (
            <FadeUp key={i} delay={i * 0.05}>
              <div className="border-b border-border">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left font-serif text-2xl md:text-3xl"
                >
                  {q}
                  <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="text-3xl font-light text-terracotta">
                    +
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 text-muted-foreground">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── FOOTER ───────────── */
export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink px-5 pb-10 pt-28 text-center text-cream">
      <FadeUp>
        <p className="text-[10px] uppercase tracking-[0.5em] text-taupe">Bis bald</p>
      </FadeUp>
      <motion.p
        className="mt-6 font-script text-[22vw] leading-none text-peach md:text-[14rem]"
        initial={{ opacity: 0, y: 80 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE_OUT }}
      >
        Anna & Thisi
      </motion.p>
      <p className="mt-6 font-serif text-xl italic text-cream/70">04. September 2027 · Gasthaus Forster am See</p>
      <p className="mt-16 text-[10px] uppercase tracking-[0.35em] text-cream/30">Mit Liebe gemacht</p>
    </footer>
  );
}
