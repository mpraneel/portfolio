# Portfolio refresh

The `hero-layout-timing` branch supplies the page hierarchy, typography, spacing, and wide technical-figure composition. Production supplies corrected content, progressive enhancement, native disclosures, copy feedback, self-hosted fonts, metadata, and the public print résumé.

## Palette

The 60–30–10 guideline informs the visual balance: black `#101114` dominates the frame, white `#FFFFFF` and grey `#858B98` provide primary and secondary text, and electric purple `#8A3FFC` marks the main action, focus, active indicators, and aligned geometry. Pale lavender `#EBDDFF` keeps small text links readable on black. White text on the purple action reaches 5.00:1 contrast. Figure surfaces use a subtle 4% tint of lavender over black, with low-opacity grey rules. The geometry fades clear of the hero copy. No particle field appears behind reading content.

The hero preserves the original per-point residual gradient: displaced points use dim violet `#40354F`, converging points interpolate toward muted purple `#8053B8`, and points within the existing lock tolerance light up in bright violet `#B98AFF`. These simulation states have separate colors from the interface accent.

## Flow and motion

The hero scrolls naturally into About (including Skills), Projects, Experience, and Contact. There is no pin, scroll lock, forced landing, or reveal that temporarily hides reading content. The hero is the only continuous animation and has an explicit pause/resume action. Its renderer observes the viewport, page visibility, and live reduced-motion changes. Project visuals come from main: a mesh-registration state comparison, a keyboard-operable robot-arm illustration, and a pipeline SVG. They respond to deliberate input and introduce no continuous animation.

The mobile menu moves focus into the navigation, makes the reading area inert, contains keyboard focus within the header, restores page scrolling on close, and returns focus to its toggle on Escape. Desktop resize closes the sheet. Native anchors retain browser history and clear the fixed header. Both `#work` and previous hash-router links remain supported.

## Content authority

The production content was already reconciled against the newer graduate CV. It remains the source for this refresh:

- GPA is 3.54 / 4.0; graduation is expected May 2027 and the Robotics Track certificate is in progress.
- The TerraMind manuscript was submitted in December 2026 and is not yet published. Event-disjoint evaluation spans 26 flood events; ongoing dataset integration is not presented as complete.
- Robot-arm measurements are simulator benchmark results and preserve the AI-assisted development disclosure.
- The MerryQuery classroom pilot is credited to the team.
- Align outcomes remain qualitative and the unverified Distributed Job Runner is omitted.
- Figures are schematic illustrations, not screenshots or benchmark data.

The public print résumé shares the corrected content model. Vite copies assets from `static/`, never the private source CVs in `public/`. The build enforces that separation and prerenders content so it can be read without JavaScript.

## About and experience layout

About matches the production composition: a large heading beside the biography, three labeled education rows below the biography, and a full-width tools band with the heading on the left and skill groups on the right. Skills remains reachable through legacy `#skills` links within About. Experience uses main’s grouped professional entries, descriptive subheadings, native disclosures, and three-column additional-work area. A subtle purple background distinguishes the section. Narrow screens stack the metadata above the description.

The Projects and Experience component layouts and figure implementations are imported from `origin/main`. Their styles are scoped to `.work` and `.experience`, so no production hero or global styling enters the landing page. Section headings use professional descriptions; the approved Contact headline remains unchanged. The existing section order is preserved.

## Section navigation and heading alignment

The intentional page order is unchanged: hero, 01 / About, 02 / Projects, 03 / Experience, and 04 / Contact. All four use the same SectionHeading component, with the label above a left-aligned heading. About is titled About me, Projects is titled Selected projects, and Experience is titled Industry & research. Contact retains its approved headline. Project illustration numbers are explicitly prefixed with Project to distinguish them from section numbers.

## Hero registration study

The hero keeps the icosahedron point-cloud ICP illustration: a source copy starts at a random rigid offset and converges onto the fixed reference in discrete steps, with a residual gradient and a locked highlight. A Stanford bunny mesh and a raymarched fractal were both tried and rejected, because the ICP registration story is the point of the hero. An information disclosure explains the schematic and links to Mesh Alignment Engine. It opens on mouse hover, keyboard focus, or tap, and Escape dismisses it.
