import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";
import Lenis from "lenis";

export const EASE = [0.76, 0, 0.24, 1] as const;
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Smooth inertial scrolling (touch keeps native feel). */
export function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4) });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -20, duration: 1.8 });
  else el.scrollIntoView({ behavior: "smooth" });
}

/** Word-by-word masked reveal. */
export function RevealText({
  text,
  className,
  delay = 0,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "span" | "h2" | "h3" | "p";
}) {
  const words = text.split(" ");
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "110%", rotate: 4 }}
            whileInView={{ y: "0%", rotate: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 1.1, ease: EASE_OUT, delay: delay + i * 0.06 }}
          >
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 1.1, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Element gently pulled toward the pointer. */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 180, damping: 14 });
  const y = useSpring(0, { stiffness: 180, damping: 14 });
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className="inline-block"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Custom cursor – only on fine pointers. */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 300, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 300, damping: 28, mass: 0.5 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      setHover(!!t.closest("a,button,input,textarea,select,[data-cursor]"));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 rounded-full bg-terracotta"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
      />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[100] rounded-full border border-terracotta/60 mix-blend-multiply"
        style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: hover ? 64 : 32,
          height: hover ? 64 : 32,
          backgroundColor: hover ? "oklch(0.77 0.08 50 / 0.35)" : "oklch(0.77 0.08 50 / 0)",
        }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
      />
    </>
  );
}

/** Opening curtain with drawn monogram. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true);
  const reduce = useReducedMotion();
  useEffect(() => {
    const t = setTimeout(() => setShow(false), reduce ? 200 : 2600);
    const t2 = setTimeout(onDone, reduce ? 250 : 3000);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [reduce]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink text-cream"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <div className="relative flex flex-col items-center">
            <svg viewBox="0 0 200 200" className="h-40 w-40 md:h-52 md:w-52">
              <motion.circle
                cx="100"
                cy="100"
                r="92"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.6"
                className="text-gold"
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: EASE }}
                style={{ originX: "50%", originY: "50%" }}
              />
              <motion.circle
                cx="100"
                cy="100"
                r="84"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.4"
                strokeDasharray="1 5"
                className="text-peach"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, rotate: 180 }}
                transition={{ duration: 2.4, ease: EASE }}
                style={{ originX: "50%", originY: "50%" }}
              />
            </svg>
            <motion.div
              className="absolute inset-0 flex items-center justify-center font-script text-6xl md:text-7xl"
              initial={{ opacity: 0, scale: 0.85, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.4, delay: 0.4, ease: EASE_OUT }}
            >
              A<span className="mx-1 text-terracotta">&</span>T
            </motion.div>
            <motion.p
              className="mt-6 font-sans text-[10px] uppercase tracking-[0.6em] text-taupe"
              initial={{ opacity: 0, letterSpacing: "1.2em" }}
              animate={{ opacity: 1, letterSpacing: "0.6em" }}
              transition={{ duration: 1.6, delay: 0.8, ease: EASE_OUT }}
            >
              04 · 09 · 2027
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Floating petals drifting through a section. */
export function Petals({ count = 14 }: { count?: number }) {
  const [petals, setPetals] = useState<
    { left: number; size: number; dur: number; delay: number; color: string; drift: number }[]
  >([]);
  useEffect(() => {
    const colors = ["var(--peach)", "var(--rose)", "var(--terracotta)", "var(--burgundy)", "var(--sage)"];
    setPetals(
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        size: 8 + Math.random() * 14,
        dur: 12 + Math.random() * 14,
        delay: -Math.random() * 20,
        color: colors[Math.floor(Math.random() * colors.length)] ?? "var(--peach)",
        drift: (Math.random() - 0.5) * 200,
      })),
    );
  }, [count]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {petals.map((p, i) => (
        <motion.span
          key={i}
          className="absolute -top-10 block"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.3,
            background: p.color,
            borderRadius: "80% 0 80% 0",
            opacity: 0.55,
          }}
          animate={{ y: ["0vh", "120vh"], x: [0, p.drift], rotate: [0, 540] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}
