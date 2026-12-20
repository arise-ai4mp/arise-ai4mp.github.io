# AI4Math site source

The site is statically rendered using `@nodefu/hut` 4.1.0 and jsdom. Hut's
`h()` API renders shared page components to DOM at build time; the generated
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

Add news in `news.json` with a unique URL-safe slug, ISO date, title,
paragraphs and links. The build generates the homepage, news index and one
`ai4math/news/<slug>/index.html` per article. Keep generated pages committed
alongside source so the existing GitHub Pages deployment can serve them.
Do not edit generated HTML directly. Update shared views in `site.mjs`,
team data in `members.json`, and styles/images in `../ai4math/assets/`.
Existing archived evidence under `../ai4math/evidence/` is not modified by the build.

## Open Graph and GitHub Actions

Every page has its own Open Graph metadata, absolute canonical URL,
Twitter/X large-card metadata and 1200 × 630 PNG preview. Images are rendered
at build time in `ai4math/assets/og/` using resvg and DejaVu Sans (install
`fonts-dejavu-core` on Debian/Ubuntu). No browser or screenshot is required.

The Pages workflow (`.github/workflows/pages.yml`) builds and tests every
push to main and every pull request. Only main pushes or manual runs from main
deploy. In repository Settings → Pages → Build and deployment → Source, select
**GitHub Actions** once. The deployed artifact contains the rebuilt public
site, not the Node dependencies or source directory. After this setup a news
entry only needs to be edited in `news.json` and pushed to main; Actions builds
and deploys it automatically.
