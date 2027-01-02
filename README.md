<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-on-dark.svg">
  <img src="assets/brand/logo-on-light.svg" width="96" alt="J0hnvexcoder logo: a code symbol drawn as one continuous line">
</picture>

# J0hnvexcoder — portfolio

The portfolio of John Angelo De Joya, a freelance full-stack web developer in Bulacan, Philippines.

Live at **https://johnvexcoder.github.io/**

## What it is

A static site: home, about, nine service pages, twenty-six project case studies, contact, privacy policy and terms. It is built once and served as plain files from GitHub Pages; there is no server.

## Built with

- Next.js (App Router, static export), React and TypeScript
- Plain CSS with design tokens; dark theme only
- GSAP with ScrollTrigger, SVG and CSS for motion
- Web3Forms and hCaptcha for the forms
- Google Analytics 4, loaded only after a visitor accepts it
- Playwright and axe-core for browser and accessibility tests

## Run it locally

Node 22 or newer.

```bash
npm ci
npm run dev
```

Then open http://127.0.0.1:3030.

## Build and check

```bash
npm run build
```

This writes the site to `out/`, adds redirect pages for retired addresses, writes the sitemap and then checks the result. The build fails on a missing page, a duplicate title, a broken internal link, a wrong canonical address, invalid structured data or a sitemap that does not match the pages.

```bash
npm run serve
```

serves `out/` at http://127.0.0.1:4173 exactly as it will be published.

## Test

```bash
npm run validate
npm run test:e2e
```

`validate` runs the type check, lint, unit tests, the build and a scan for secrets. `test:e2e` runs the browser tests against the built site; outside requests are blocked and the form, captcha and analytics providers are mocked, so no real message is ever sent.

## Where things live

| Folder | Contents |
| --- | --- |
| `app/` | Pages and routes |
| `components/` | Interface pieces, grouped by page |
| `content/` | Projects, services and profile as JSON. Edit text here |
| `assets/` | Original images; smaller versions are generated at build time. The logo files are in `assets/brand/` |
| `styles/` | Tokens and stylesheets |
| `lib/` | Site settings, metadata, structured data, analytics, validation |
| `scripts/` | Build steps and the export checks |
| `tests/` | Unit and browser tests |
| `tools/` | Scripts run by hand, such as the one that makes the logo files |

After changing content, build locally and commit `content/lastmod.json` with your change: it records the day each page last changed, and the sitemap reads it.

## Logo

The logo is the code symbol `</>` drawn as one continuous line. Its shape is stored once, in `lib/brand-mark.json`, and the header, footer, site icons and link preview images all use it. After changing it:

```bash
node tools/build-brand.mjs
npm run build
npm run og
npm run build
```

The first command writes the site icons and the files in `assets/brand/`. `npm run og` redraws the preview images shown when a page is shared.

## Publish

Every push to `main` publishes automatically. The **Validate and publish** workflow runs every check and browser test first and only publishes if all of them pass; if anything fails, the live site stays as it was. It can also be started by hand from the **Actions** tab.

The previous version of the site is kept as release `v2.1.5` and branch `portfolio-v2.1.5-backup`.

## Contact

[LinkedIn](https://www.linkedin.com/in/johnvexcoder/) · [GitHub](https://github.com/johnvexcoder) · or the contact form on the site.

The code is published for reference. The text, photographs, screenshots and the J0hnvexcoder name and mark are not licensed for reuse.
