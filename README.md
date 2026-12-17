# Praneel Magapu · praneelmagapu.me

A portfolio about software at the boundary of systems, geometry, and perception. Built with React, TypeScript, and Vite; prerendered to static HTML for GitHub Pages.

## Development

```sh
npm ci
npm run dev
```

Node 22 or newer is recommended. `npm run check` runs TypeScript checks.

## Build and preview

```sh
npm run build
npm run preview
```

The build type-checks, bundles, prerenders the public professional record, then verifies deployment assets and private CV exclusion. React hydrates that HTML for the interactive controls. No application server, database, credentials, analytics, or external font service is needed.

## Browser checks

```sh
npx playwright install chromium
npm run build
npm test
```

To use installed Google Chrome instead: `BROWSER_CHANNEL=chrome npm test`.

The suite starts a production preview and checks four viewport widths (320, 390, 768, 1440), WCAG A/AA rules through axe, mobile navigation and Escape handling, project disclosures, the joint-angle control, legacy links, clipboard success/failure, reduced motion, print visibility, and content without JavaScript. Automated accessibility checks complement visual and keyboard review; they are not a conformance certification.

## Deployment

`npm run deploy` builds and publishes `dist/` to the `gh-pages` branch using the authenticated local Git identity. This changes the live website. `static/CNAME` preserves the custom domain. GitHub Pages should serve that branch at its root, with HTTPS enabled in repository settings.

**Private CVs must stay private.** The two supplied source CVs remain in `public/`, ignored by Git. Vite deliberately uses `static/` as its public directory, so nothing in `public/` is copied or served. Do not move source CVs into `static/`. The build fails if a PDF is found in `dist/`, or either supplied source CV becomes tracked. The Print résumé action uses a separately composed HTML view, not a source file.

## Structure

- `src/data.ts`: sourced project, experience, and research content.
- `src/components/`: page sections, shared SVG figures, and print résumé.
- `src/styles/tokens.css`: palette, font families, and self-hosted font faces.
- `src/styles/global.css`: layout, typography, responsive rules, and print styles.
- `static/`: reviewed deployment assets only: domain, fonts and license, favicon, share image, robots, sitemap.
- `scripts/prerender.mjs`: ephemeral SSR compilation for static HTML; no runtime server.
- `scripts/check-build.mjs`: deployment and CV privacy checks.
- `tests/portfolio.spec.ts`: browser regression suite.

The figures are deterministic illustrations, not measured project outputs. The arm control demonstrates forward kinematics in an illustrative two-link arm; it does not claim to run the linked C++ safety supervisor. Native `<details>` keeps technical notes accessible without JavaScript. Old `#/projects`, `#/experience`, `#/skills`, and other section links are migrated after hydration.

See [design and content decisions](docs/design-and-content.md) for the assessment and factual boundaries.
