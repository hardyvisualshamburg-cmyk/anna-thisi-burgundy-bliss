import { createFileRoute } from "@tanstack/react-router";
import { SaveTheDate } from "@/components/save-the-date";
import laughPhoto from "@/assets/couple_laughing.jpg.asset.json";
import ringPhoto from "@/assets/ring_hand.jpg.asset.json";
import gazePhoto from "@/assets/couple_gaze.jpg.asset.json";
import silkRibbonAsset from "@/assets/silk-ribbon.png.asset.json";
import watercolorRibbon from "@/assets/watercolor-ribbon-wash.jpg.asset.json";

export const Route = createFileRoute("/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { open?: boolean } => ({
    open: search["open"] === true || search["open"] === "true",
  }),
  head: () => ({
    links: [laughPhoto.url, ringPhoto.url, gazePhoto.url, silkRibbonAsset.url, watercolorRibbon.url].map((href) => ({
      rel: "preload",
      as: "image",
      href,
    }) as const),
    meta: [
      { title: "Save the Date · Anna-Lena & Matthias · 25.06.2027" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Anna-Lena & Matthias haben sich verlobt – Freitag, 25. Juni 2027 · Standesamt Nandlstadt." },
      { property: "og:title", content: "Anna-Lena & Matthias · Save the Date" },
      { property: "og:description", content: "Freitag, 25. Juni 2027 · Standesamt Nandlstadt" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { open } = Route.useSearch();
  return <SaveTheDate initialOpen={open === true} />;
}
