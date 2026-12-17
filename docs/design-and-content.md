# Design and content decisions

## Assessment

The deployed site used a dark background, orange gradients, point-cloud animation, dense project cards, and a long experience timeline. The local working tree had a newer dark/teal direction with animated technical scenes and a hash-routed landing page. Its technical subject matter was distinctive, but reading the evidence required additional navigation and the visual effects competed with the professional record.

The strongest differentiator is the connection between geometry, model evaluation, physical constraints, and reliable systems. Production medical-device software, satellite flood research, live rocket telemetry, and robotics make that connection credible. A long list of technologies communicates less than a few inspectable engineering decisions.

## Direction

An engineering fieldbook: paper, graphite, and oxide; precise wireframe studies; editorial contrast between a clear sans serif and an italic book serif. Geist and Geist Mono are self-hosted under their SIL license, with system serif fallbacks. No per-frame animation, scroll hijacking, card grid, decorative status indicators, or dependency-heavy visual effects.

A 4px spacing base governs layout. Desktop uses a 1280px maximum container, 12/16/24/32/40/48/64/80/112px spacing steps, and deliberate two- and three-column compositions. Mobile collapses at 640px with 20px side margins. Body copy is 17px desktop and 16px mobile. Oxide marks links, figure geometry, and section annotations. The dark experience section creates a clear shift from personal projects to work in organizations.

The sequence is identity and current context, selected work, professional evidence, background and capabilities, then contact. Technical notes expand on demand. Native controls, visible focus, a skip link, reduced-motion support, and static HTML keep the interface usable with minimal JavaScript.

## Factual authority

The shorter, newer source is `Praneel_Magapu_CV_Grad.pdf`. The longer source is `Praneel_Magapu_CV(1).pdf`. Both were extracted in full, with rendered pages reviewed. The graduate CV takes precedence for dates, GPA, current research, robotics, and manuscript status. These source files are deliberately not part of the deployable site or Git history.

- GPA is 3.54, not the rounded 3.5 in the longer source.
- Graduation is expected May 2027; the robotics certificate remains in progress.
- The flood-mapping manuscript was submitted in December 2026, not accepted or published.
- Flood research uses event-disjoint evaluation across 26 events; dataset integration is ongoing, not represented as complete.
- Model size, local staging, tile corpus, HPC data volume, and epoch timing are from the newer CV. Timing is qualified as approximate.
- The arm benchmark is a simulated faulty-command experiment. The engineering notes preserve the AI-assisted development disclosure and do not imply hardware safety certification.
- Project illustrations are labeled as schematics. The interactive arm is a small forward-kinematics illustration, not the project simulator.
- Align outcomes remain qualitative; no invented percentage improvements.
- Classroom deployment is credited to the MerryQuery team.
- The unverified distributed job-runner description in the old site was not carried forward. The CV-supported work offers enough stronger evidence.
- No testimonials, availability claims, acceptance claims, or invented hiring outcomes were added.

## Architecture

Static hosting fits this product. Contact uses mailto and clipboard, so there is no form to secure or unnecessary email backend to operate. React handles only navigation feedback, the diagram control, clipboard feedback, and hydration. Native disclosures work without JavaScript. A separate HTML print résumé shares the content model.

The public directory is intentionally `static/`; Vite's default `public/` would otherwise publish the private CVs despite Git ignore rules. Build checks enforce no PDFs in the output and no tracked source CVs. An ephemeral SSR build generates the HTML without a persistent build-time server. Metadata, Person structured data, canonical URL, robots, sitemap, favicon, and a 1200×630 PNG share image are included.

## Verification

Desktop, tablet, and mobile screenshots were inspected at 1440, 768, 390, and 320px. Browser checks cover navigation, keyboard focus, disclosures, clipboard success/failure, the arm control, legacy hash links, reduced motion, and print behavior. Axe checks cover WCAG A/AA rules. The HTML print view was rendered to PDF and visually reviewed. The production build also checks deployment assets and private-source exclusion.

The live domain is unchanged until deployment. The pre-existing working tree was snapshotted to `.portfolio-before.local/original-src`, with staged and unstaged patches alongside it, before the implementation was replaced. This local backup directory is ignored by Git and excluded from deployment.
