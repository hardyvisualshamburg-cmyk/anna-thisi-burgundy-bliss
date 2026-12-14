import { createContext, useContext } from "react";
import { VARIANTS, type Variant } from "@/lib/variants";

export const VariantContext = createContext<{ variant: Variant; k: string | null }>({ variant: VARIANTS.standesamt, k: null });
export const useVariant = () => useContext(VariantContext);
