import { createFileRoute } from "@tanstack/react-router";
import { SaveTheDate } from "@/components/save-the-date";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Save the Date · Anna-Lena & Matthias · 25.06.2027" },
      { name: "description", content: "Anna-Lena & Matthias haben sich verlobt – merkt euch den 25. Juni 2027, Standesamt Nandlstadt. Öffne deinen Umschlag." },
      { property: "og:title", content: "Save the Date · Anna-Lena & Matthias" },
      { property: "og:description", content: "25.06.2027 · Standesamt Nandlstadt" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SaveTheDate,
});
