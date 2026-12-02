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

- The invitation uses a lazy-loaded React Three Fiber scene on a client-rendered index route, because WebGL must not render during SSR.
- Keep the opening timeline in pure TypeScript and derive every mesh pose from elapsed time; skipped frames must never stall or reorder the reveal.
- Define WebGL-compatible sRGB palette companions in global CSS, so Three.js materials follow the site's semantic colors.
- Render the scene on demand when idle, cap pixel density and use shader vertex deformation for paper; this bounds phone rendering work without heavy model downloads.
- The envelope lies on a 3D table and a timeline-driven camera rig frames each beat; wax shards use fixed-step physics in timeline.ts so results are deterministic regardless of frame rate.
- Scene surface detail (paper fibres, cotton card with letterpress/foil, woven linen tablecloth, stamped wax) comes from seeded procedural canvas maps in paper-textures.ts; this keeps realism without image downloads and stays deterministic.
- Dev builds read window.__envT (seconds) to freeze the opening timeline for screenshot checks of single beats.
