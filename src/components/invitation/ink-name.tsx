import { motion } from "motion/react";
import { ASCENT, DESCENT } from "./name-paths";
import { glyphWindow, pathWeight } from "./writing-timeline";

const INK = "var(--ink)";
const WET = "var(--ink-wet)";

/** A line of script written stroke by stroke: the pen traces each glyph, ink floods in, then dries from glossy to matte. */
export function InkName({ glyphs, width, span, instant, className, label }: {
  glyphs: readonly string[]; width: number; span: readonly [number, number]; instant: boolean; className?: string; label: string;
}) {
  const weights = glyphs.map(pathWeight);
  const pad = 120;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${-pad} ${-ASCENT} ${width + pad * 2} ${ASCENT - DESCENT}`}
      className={className}
      style={{ overflow: "visible" }}
    >
      {glyphs.map((d, i) => {
        const { start, duration } = glyphWindow(span, weights, i);
        const t = (delay: number, dur: number, ease: readonly number[] | string = [0.45, 0.05, 0.25, 1]) =>
          instant ? { duration: 0 } : { delay, duration: dur, ease: ease as never };
        return (
          <g key={i}>
            <motion.path
              d={d}
              fill="none"
              stroke={INK}
              strokeWidth={9}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={instant ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 1, 1, 0] }}
              transition={instant ? { duration: 0 } : { pathLength: { delay: start, duration: duration * 1.15, ease: [0.4, 0.1, 0.3, 1] }, opacity: { delay: start, duration: duration * 1.15 + 0.6, times: [0, 0.05, 0.8, 1] } }}
            />
            <motion.path
              d={d}
              initial={instant ? false : { opacity: 0, fill: WET }}
              animate={{ opacity: 1, fill: INK }}
              transition={{ opacity: t(start + duration * 0.45, duration * 0.9), fill: t(start + duration + 0.2, 1.4, "easeOut") }}
            />
          </g>
        );
      })}
    </svg>
  );
}
