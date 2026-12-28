<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The cover in src/components/invitation/ribbon-card.tsx is a frosted vellum gatefold with a preloaded photographic silk ribbon (CDN pointer src/assets/silk-ribbon.png.asset.json): clean its alpha once in a browser canvas, clip all ribbon layers to the card edges and retract masked ends sideways before overlapping vellum wings open, right before left; keep paper noise static and animations transform/opacity-only for lightweight loading.
- Keep the cover and inner invitation pre-mounted as separate layers from the first render; reveal with GPU-friendly transform/opacity and accessibility state, never conditional mounting, to avoid iOS reload flashes and layout shifts.
- Preserve ribbon-timeline.ts and its tested ribbon beats unchanged; the photographic ribbon and vellum cover own their independent choreography in ribbon-card.tsx so the existing invitation flow stays compatible.
- Paper texture uses inline SVG filters/noise instead of images, to keep loading fast.
- Keep the original-color photos in PolaroidTriptych as one PHOTOS list shown side by side (no stack) with an accessible, keyboard-dismissable portal viewer; the separate photo module keeps collage interactions independent of the pre-mounted cover.
- Keep calendar-day counting and RFC-folded all-day calendar export in src/lib/event-date.ts; refresh the visible day count only at local midnight or tab return to avoid a seconds ticker and daylight-saving drift.
- Tap anywhere skips to the finished card and reduced motion renders it finished, so no one waits on the animation.
- Guest Q&A: askGuestQuestion server fn (src/lib/guest-qa.functions.ts) streams openai/gpt-6.1-sol and answers only from EVENT_FACTS (src/lib/event-facts.ts), so facts live in one place.
- Keep variant-specific RSVP deadlines in event-facts.ts and derive both form labels and assistant facts from them to prevent conflicting dates; deadlines remain informational.
- RSVPs go through submitRsvp (src/lib/rsvp.functions.ts), which stores the row with the public key under the insert-only policy and then emails the fixed address in email-templates/rsvp-notification.tsx, keyed by row id; a failed email never fails the reply, so no answer is lost or readable by guests.
- Hotel demand belongs to the RSVP: rsvp-hotel.ts validates wedding-only requests, NULL means uncollected, zero means no room, and the database mirrors the bounds; keep cached completion variant-scoped so one invitation cannot hide the other form.

- Mobile memory: ribbon and watercolor canvas cleanup run at a capped working size, vellum wings skip backdrop-blur below sm, no deviceorientation listener — full-size copies crashed Android phones.
- The calendar download is served by src/routes/api/public/kalender[.]ics.ts from event-date.ts, not a data: link, so Android browsers do not reload the page.
- Two private invitation variants (standesamt, kirche) live in src/lib/variants.ts and reach components via VariantContext; fixed paths /hochzeit (kirche) and /verlobung or /standesamt render a variant directly via InvitationPage, ?k=<code> on / still picks one through resolveVariant, codes stay in variant-tokens.server.ts, unknown codes fall back to standesamt, and no variant may mention or link the other. Variant palettes override CSS vars on html[data-variant] so portals match.
