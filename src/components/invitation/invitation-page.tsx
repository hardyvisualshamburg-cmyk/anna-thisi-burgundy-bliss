import { SaveTheDate } from "@/components/save-the-date";
import { VariantContext } from "@/components/invitation/variant-context";
import { VARIANTS, type VariantId } from "@/lib/variants";

export const validateInvitationSearch = (search: Record<string, unknown>): { open?: boolean } =>
  search["open"] === true || search["open"] === "true" ? { open: true } : {};

export function invitationHead(id: VariantId) {
  const v = VARIANTS[id];
  return {
    links: [...v.photos.map((p) => p.src), v.silk, v.wash].map((href) => ({ rel: "preload", as: "image", href }) as const),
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
}

export function InvitationPage({ id, open }: { id: VariantId; open: boolean }) {
  return (
    <VariantContext.Provider value={{ variant: VARIANTS[id], k: null }}>
      <SaveTheDate initialOpen={open} />
    </VariantContext.Provider>
  );
}
