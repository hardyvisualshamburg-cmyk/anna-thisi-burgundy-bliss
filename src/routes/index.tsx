import { createFileRoute } from "@tanstack/react-router";
import { SaveTheDate } from "@/components/save-the-date";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Save the Date · Anna & Thisi · 04.09.2027" },
      { name: "description", content: "Anna & Thisi heiraten am 04. September 2027 im Gasthaus Forster am See, Eching. Öffne deinen Umschlag." },
      { property: "og:title", content: "Save the Date · Anna & Thisi" },
      { property: "og:description", content: "04.09.2027 · Gasthaus Forster am See, Eching" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SaveTheDate,
});
