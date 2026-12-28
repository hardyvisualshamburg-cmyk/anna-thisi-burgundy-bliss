import { SaveTheDate } from "@/components/save-the-date";
import { VariantContext } from "@/components/invitation/variant-context";
import { VARIANTS, type VariantId } from "@/lib/variants";

export const validateInvitationSearch = (search: Record<string, unknown>): { open?: boolean } =>
  search["open"] === true || search["open"] === "true" ? { open: true } : {};

export function invitationHead(id: VariantId) {
  const v = VARIANTS[id];
  const imageMeta = v.ogImage
    ? [
        { property: "og:image", content: v.ogImage.url },
        { property: "og:image:type", content: v.ogImage.type },
        { property: "og:image:width", content: String(v.ogImage.width) },
        { property: "og:image:height", content: String(v.ogImage.height) },
        { property: "og:image:alt", content: v.ogImage.alt },
        { name: "twitter:image", content: v.ogImage.url },
      ]
    : [];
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
      ...imageMeta,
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
