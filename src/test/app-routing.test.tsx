import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { Route as invitationRoute } from "@/routes/index";
import { Route as standesamtRoute } from "@/routes/standesamt";
import { Route as hochzeitRoute } from "@/routes/hochzeit";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("keeps the private invitation excluded from search-engine indexing", async () => {
    const head = invitationRoute.options.head;
    if (!head) throw new Error("Invitation metadata is missing");
    // The head is static and does not read route context.
    const metadata = await head({} as Parameters<typeof head>[0]);
    expect(metadata?.meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
  });
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("accepts ?open=true for direct QA access to the inner invitation", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/", { open: "true" });

    expect(matches.at(-1)?.search).toEqual({ open: true });
  });

  it("omits ?open=false on clean invitation URLs", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/").at(-1)?.search).toEqual({});
    expect(router.matchRoutes("/standesamt").at(-1)?.search).toEqual({});
    expect(router.matchRoutes("/hochzeit").at(-1)?.search).toEqual({});
  });

  it("serves a dedicated absolute JPEG share image for Standesamt only", async () => {
    const standesamtMeta = (await standesamtRoute.options.head?.({} as never))?.meta ?? [];
    const ogImage = standesamtMeta.find((m) => m && "property" in m && m.property === "og:image");
    const twImage = standesamtMeta.find((m) => m && "name" in m && m.name === "twitter:image");
    expect(ogImage).toMatchObject({
      property: "og:image",
      content: expect.stringMatching(/^https:\/\/annaundmatthias\.life\/__l5e\/assets-v1\/.*standesamt_preview\.jpg$/),
    });
    expect(twImage).toMatchObject({
      name: "twitter:image",
      content: (ogImage as { content: string }).content,
    });
    expect(standesamtMeta).toContainEqual({ property: "og:image:width", content: "1200" });
    expect(standesamtMeta).toContainEqual({ property: "og:image:height", content: "630" });

    const hochzeitMeta = (await hochzeitRoute.options.head?.({} as never))?.meta ?? [];
    expect(hochzeitMeta.some((m) => m && "property" in m && m.property === "og:image")).toBe(false);
  });
});
