import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Cursor, Intro, useLenis } from "@/components/wedding/fx";
import {
  Countdown,
  Faq,
  Footer,
  Gallery,
  Hero,
  Location,
  Nav,
  Palette,
  Rsvp,
  Schedule,
  Story,
} from "@/components/wedding/sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Anna & Thisi · 04.09.2027 · Wir heiraten" },
      {
        name: "description",
        content: "Anna & Thisi heiraten am 04. September 2027 im Gasthaus Forster am See in Eching. Alle Infos & Zusage.",
      },
      { property: "og:title", content: "Anna & Thisi heiraten · 04.09.2027" },
      { property: "og:description", content: "Gasthaus Forster am See, Eching – Ablauf, Location, Dresscode und Zusage." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [ready, setReady] = useState(false);
  useLenis();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <div className="grain">
      <Intro onDone={() => setReady(true)} />
      <Cursor />
      <motion.div className="fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-terracotta" style={{ scaleX: bar }} />
      <Nav />
      <main>
        <Hero ready={ready} />
        <Countdown />
        <Story />
        <Schedule />
        <Location />
        <Palette />
        <Gallery />
        <Rsvp />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
