import type { VariantId } from "./variants";

/** Private link codes. Server-only so the church-wedding code never ships in the browser bundle. */
const TOKENS: Record<string, VariantId> = { GEWj9PDWdQc4: "kirche" };

export function variantForToken(k: string | null | undefined): VariantId {
  return (k && TOKENS[k]) || "standesamt";
}
