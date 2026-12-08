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

- The Save the Date is a silk-band reveal (src/components/invitation/ribbon-card.tsx): a rectangular linen label with the A & M monogram sits exactly on the 50% fold over a split navy silk band; the band halves slide left and right while two CSS-3D card halves fold open, transform/opacity only, so it stays light on phones without WebGL or images.
- Keep the cover and inner invitation pre-mounted as separate layers from the first render; reveal with GPU-friendly transform/opacity and accessibility state, never conditional mounting, to avoid iOS reload flashes and layout shifts.
- Keep the choreography in ribbon-timeline.ts (pure TS, tested); components only read its beats, so timing changes stay in one place.
- Paper texture uses inline SVG filters/noise instead of images, to keep loading fast.
- Tap anywhere skips to the finished card and reduced motion renders it finished, so no one waits on the animation.
- The closed cover uses a split flat band and a rectangular linen label on the fold, never a round medallion, bow or dangling strands; on opening, the label lifts and fades minimally while the band halves slide symmetrically left and right with a decelerating ease.
- Guest Q&A: askGuestQuestion server fn (src/lib/guest-qa.functions.ts) streams openai/gpt-6.1-sol and answers only from EVENT_FACTS (src/lib/event-facts.ts), so facts live in one place.
- RSVPs go straight from the browser into public.rsvps (anon INSERT only, no reads), so guests never need an account and nobody can read others' answers.
