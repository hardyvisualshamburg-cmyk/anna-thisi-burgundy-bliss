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

- The Save the Date is a handwritten reveal (src/components/invitation): names are written stroke by stroke from pre-converted Pinyon Script glyph outlines in name-paths.ts, so no font load or WebGL is needed and it stays light on phones.
- Keep the choreography in writing-timeline.ts (pure TS, tested); components only read its beats, so timing changes stay in one place.
- Watercolour and paper texture use inline SVG filters/noise instead of images, to keep loading fast.
- Tap anywhere skips to the finished card and reduced motion renders it finished, so no one waits on the animation.
