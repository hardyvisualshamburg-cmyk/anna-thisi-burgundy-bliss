import { createFileRoute } from "@tanstack/react-router";
import { SaveTheDate } from "@/components/save-the-date";
import { VariantContext } from "@/components/invitation/variant-context";
import { VARIANTS } from "@/lib/variants";
import { resolveVariant } from "@/lib/variant.functions";
import silkRibbonAsset from "@/assets/silk-ribbon.png.asset.json";
import watercolorRibbon from "@/assets/watercolor-ribbon-wash.jpg.asset.json";

export const Route = createFileRoute("/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { open?: boolean; k?: string } => ({
    open: search["open"] === true || search["open"] === "true",
    ...(typeof search["k"] === "string" && search["k"] ? { k: search["k"] } : {}),
  }),
  loaderDeps: ({ search }) => ({ k: search.k }),
  loader: ({ deps }) => resolveVariant({ data: { k: deps.k ?? "" } }),
  head: ({ loaderData }) => {
    const v = VARIANTS[loaderData ?? "standesamt"];
    return {
      links: [...v.photos.map((p) => p.src), silkRibbonAsset.url, watercolorRibbon.url].map((href) => ({
        rel: "preload",
        as: "image",
        href,
      }) as const),
      meta: [
        { title: v.title },
        { name: "robots", content: "noindex, nofollow" },
        { name: "description", content: v.description },
        { property: "og:title", content: "Anna-Lena & Matthias · Save the Date" },
        { property: "og:description", content: v.ogDescription },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: () => <p className="p-10 text-center font-serif italic text-ink">Die Einladung konnte nicht geladen werden. Bitte lade die Seite neu.</p>,
  notFoundComponent: () => <p className="p-10 text-center font-serif italic text-ink">Diese Seite gibt es nicht.</p>,
  component: HomePage,
});

function HomePage() {
  const { open, k } = Route.useSearch();
  const id = Route.useLoaderData();
  const variant = VARIANTS[id];
  return (
    <VariantContext.Provider value={{ variant, k: id === "kirche" ? k ?? null : null }}>
      <SaveTheDate initialOpen={open === true} />
    </VariantContext.Provider>
  );
}
