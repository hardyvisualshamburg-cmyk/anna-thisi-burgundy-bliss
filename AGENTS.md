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

- The cover in src/components/invitation/ribbon-card.tsx is a frosted vellum gatefold over a printed deckle-paper card: two overlapping translucent wings open on their outside vertical hinges, right before left, then the stationary full-screen stage fades; use existing palette tokens, static paper noise and transform/opacity animation without WebGL or images to keep loading light.
- Keep the cover and inner invitation pre-mounted as separate layers from the first render; reveal with GPU-friendly transform/opacity and accessibility state, never conditional mounting, to avoid iOS reload flashes and layout shifts.
- Preserve ribbon-timeline.ts and its tested ribbon beats unchanged; the replacement vellum cover owns its independent wing/fade timing in ribbon-card.tsx because it has no ribbon choreography.
- Paper texture uses inline SVG filters/noise instead of images, to keep loading fast.
- Tap anywhere skips to the finished card and reduced motion renders it finished, so no one waits on the animation.
- Guest Q&A: askGuestQuestion server fn (src/lib/guest-qa.functions.ts) streams openai/gpt-6.1-sol and answers only from EVENT_FACTS (src/lib/event-facts.ts), so facts live in one place.
- RSVPs go straight from the browser into public.rsvps (anon INSERT only, no reads), so guests never need an account and nobody can read others' answers.
