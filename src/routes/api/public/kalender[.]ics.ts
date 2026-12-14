import { createFileRoute } from "@tanstack/react-router";
import { buildCalendar } from "@/lib/event-date";
import { variantForToken } from "@/lib/variant-tokens.server";

// Public, static calendar file: a real download instead of a data: link, which some Android browsers hand off by reloading the page.
// ?k= picks the private variant; without a valid code it is the civil-ceremony calendar.
export const Route = createFileRoute("/api/public/kalender.ics")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(buildCalendar(new URL(request.url).searchParams.get("v") === "kirche" ? "kirche" : variantForToken(new URL(request.url).searchParams.get("k"))), {
          headers: {
            "Content-Type": "text/calendar; charset=utf-8",
            "Content-Disposition": 'attachment; filename="anna-lena-matthias-hochzeit.ics"',
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
});
