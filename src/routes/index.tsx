import { createFileRoute } from "@tanstack/react-router";
import { SaveTheDate } from "@/components/save-the-date";
import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";
import silkRibbonAsset from "@/assets/silk-ribbon.png.asset.json";
import watercolorRibbon from "@/assets/watercolor-ribbon-wash.jpg.asset.json";

export const Route = createFileRoute("/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { open?: boolean } => ({
    open: search["open"] === true || search["open"] === "true",
  }),
  head: () => ({
    links: [pubPhoto.url, storyRing, selfiePhoto.url, silkRibbonAsset.url, watercolorRibbon.url].map((href) => ({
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
