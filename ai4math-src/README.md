# AI4Math site source

The site is statically rendered using `@nodefu/hut` 4.1.0 and jsdom. Hut's
JSX runtime renders shared page components to DOM at build time via tsx; the generated
HTML is served directly by GitHub Pages without needing client-side rendering
or hash routing. The existing Bootstrap theme and torus-knot illustration are retained.

## Build and update

Use Node.js 24 or newer:

```sh
cd ai4math-src
npm ci
npm run build
npm test
```

Add one TOML file per article in `news/` (for example,
`news/new-discovery.toml`). The filename becomes the URL slug. Use a quoted
ISO date, a title, a multiline body and optional link tables:

```toml
title = "New discovery"
date = "2026-12-20"

body = """
Write the first paragraph here, wrapping across lines
as needed.

A blank line starts a new paragraph.
"""

[[links]]
label = "Paper"
url = "https://example.org/"
```

Use TOML triple single quotes for literal text (including backslashes)
or triple double quotes for escaped strings. The build generates the homepage,
news index and one `dist/ai4math/news/<slug>/index.html` per article. GitHub Actions
rebuilds and deploys these pages from source; no manual HTML changes are needed.
Generated HTML and OGP images are not tracked by Git. Each build recreates
`dist/` from scratch, leaving the source tree unchanged.
Update shared views in `site.jsx` and the build entry point in `build.jsx`,
team data in `members.toml`, and styles/images in `../ai4math/assets/`.
Existing archived evidence under `../ai4math/evidence/` is not modified by the build.

## Open Graph and GitHub Actions

Every page has its own Open Graph metadata, absolute canonical URL,
Twitter/X large-card metadata and 1200 × 630 PNG preview. Images are rendered
at build time in `dist/ai4math/assets/og/` using resvg and DejaVu Sans (install
`fonts-dejavu-core` on Debian/Ubuntu). No browser or screenshot is required.

The Pages workflow (`.github/workflows/pages.yml`) builds and tests every
push to main and every pull request. Only main pushes or manual runs from main
deploy. In repository Settings → Pages → Build and deployment → Source, select
**GitHub Actions** once. The deployed artifact contains the rebuilt public
site, not the Node dependencies or source directory. After this setup a news
entry only needs to be added or edited in `news/*.toml` and pushed to main; Actions builds
and deploys it automatically.
