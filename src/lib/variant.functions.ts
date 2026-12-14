import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { variantForToken } from "./variant-tokens.server";

export const resolveVariant = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ k: z.string().max(64) }).parse(d))
  .handler(async ({ data }) => variantForToken(data.k));
