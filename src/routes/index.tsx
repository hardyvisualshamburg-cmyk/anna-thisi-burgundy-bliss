import { createFileRoute } from "@tanstack/react-router";
import { SaveTheDate } from "@/components/save-the-date";
import { VariantContext } from "@/components/invitation/variant-context";
import { invitationHead } from "@/components/invitation/invitation-page";
import { VARIANTS } from "@/lib/variants";
import { resolveVariant } from "@/lib/variant.functions";

export const Route = createFileRoute("/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { open?: boolean; k?: string } => ({
    ...(search["open"] === true || search["open"] === "true" ? { open: true } : {}),
    ...(typeof search["k"] === "string" && search["k"] ? { k: search["k"] } : {}),
  }),
  loaderDeps: ({ search }) => ({ k: search.k }),
  loader: ({ deps }) => resolveVariant({ data: { k: deps.k ?? "" } }),
  head: ({ loaderData }) => invitationHead(loaderData ?? "standesamt"),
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
