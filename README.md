# praneelmagapu.me

A single-page portfolio built with React, TypeScript, and Vite. The layout follows `hero-layout-timing`: a name-led introduction, About (including Skills), Projects, Experience, and Contact. The palette pairs a black frame with white and grey text, electric purple accents, and pale lavender links.

## Development

```sh
npm install
npm run dev
```

## Validation and preview

```sh
npm run check
npm run test:motion
npm run build
npm run preview
```

The build prerenders the page into static HTML, so the professional content, navigation, and native disclosures remain usable without JavaScript. React hydrates the menu, animation controls, clipboard feedback, and print actions. Fonts are self-hosted.

The motion check exercises the hero renderer’s pause, visibility, reduced-motion, and cleanup behavior without a browser. The production build checks static content, deployment assets, and private-source exclusion.

## Content and assets

`src/data.ts` holds the corrected project, employment, research, and teaching content from production and also feeds the public print résumé. Source CVs live in `public/`, which is deliberately excluded from Vite’s deploy assets. Only reviewed assets in `static/` are copied to the build. The private CVs and older PDF résumés must never be published. The one exception is `static/Praneel_Magapu_Resume.pdf`, a copy of `public/Praneel_Magapu_Resume.pdf`, which the résumé links in the hero, navigation, and Contact open. Re-copy it when the résumé changes.

The hero illustrates ICP registration on an icosahedron point cloud and contains the only continuous animation. It uses native page scrolling with no pin, forced pause, or scroll takeover. The geometry can be paused and stops when offscreen, when the tab is hidden, or when reduced motion is enabled. Project figures use main’s synthetic surface comparison, keyboard-operable robot-arm control, and pipeline SVG. Reading sections have no background particle field.

## Deployment

```sh
npm run deploy
```

Builds and publishes `dist/` to the `gh-pages` branch for the root custom domain. Local validation and preview do not deploy the site.

## Section layouts

Projects and Experience use the production component layouts from `main`, with section-scoped styles mapped to the black/electric-purple theme. About includes Skills, and Contact keeps the approved production wording and composition. Section headings stay plain. The existing hero, registration gradient, navigation, section order, and shared styles are preserved.

The hero’s information disclosure explains the registration schematic and links to Mesh Alignment Engine.
