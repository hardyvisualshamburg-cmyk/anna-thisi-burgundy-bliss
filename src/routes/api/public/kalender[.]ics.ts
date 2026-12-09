import { createFileRoute } from "@tanstack/react-router";
import { CALENDAR_ICS } from "@/lib/event-date";

// Public, static calendar file: a real download instead of a data: link, which some Android browsers hand off by reloading the page.
export const Route = createFileRoute("/api/public/kalender.ics")({
  server: {
    handlers: {
      GET: () =>
        new Response(decodeURIComponent(CALENDAR_ICS.slice(CALENDAR_ICS.indexOf(",") + 1)), {
          headers: {
            "Content-Type": "text/calendar; charset=utf-8",
            "Content-Disposition": 'attachment; filename="anna-lena-matthias-verlobung.ics"',
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
});
