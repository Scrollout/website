---
type: Reference
title: Website architecture
description: How the static site is structured, built, tested and hosted, with a diagram.
tags: [architecture, astro, azure]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T13:00:00Z }
---
**TL;DR:** A purely static Astro site; the same `dist/` is tested in a hardened nginx container, then published by GitHub Actions to a free Azure Static Web App. No server code, no third parties, no published email.

```mermaid
flowchart LR
  subgraph Source["Repo (GitHub, main)"]
    P["src/pages: .astro and Markdown"]
    L["layouts: Base, Doc, Markdown"]
    C["components: MailForm"]
    D["data: nav, features, contact"]
    S["styles/global.css"]
    PUB["public: mailform.js, theme-init.js, img, staticwebapp.config.json"]
  end
  Source -->|astro build| DIST["dist/ (static HTML, CSS, WebP, 1-2 KB JS)"]
  DIST --> IMG["Docker image: nginx-unprivileged, read-only, uid 101"]
  IMG --> T["Tests (local and CI)"]
  T --> E2E["Playwright: 9 parallel browser/device containers"]
  T --> SCAN["Scanners: npm audit, gitleaks, hadolint, Trivy, actionlint, zizmor"]
  T --> LH["Lighthouse: all pages, 4 shards"]
  E2E & SCAN & LH -->|all green, push to main| DEP["GitHub Actions deploy job"]
  DEP -->|OIDC, managed identity| SWA["Azure Static Web App (free)"]
  SWA --> U["scrollout.net (default); www.scrolloutf1.com 301 to it"]
  U -.->|visitor fills form| MF["mailform.js builds mailto in the browser"]
  MF -.-> MAIL["Visitor's mail client"]
```

- **Pages:** `src/pages` (home, download, license, screenshots, pyzor, credits, safe-senders, reputation, `deploy/*`, 404). Markdown pages use `layouts/Markdown.astro`; docs pages add the sidebar via `Doc.astro`.
- **Navigation:** `src/data/nav.ts` drives the header links and the mobile bottom tab bar; header shows the current section as the page scrolls.
- **Forms:** `MailForm.astro` + `public/mailform.js`; there is no reply-to field (the email app sends from the visitor's own address); recipient is base64 in `data-to`, so no address or `mailto:` is in the HTML. Disabled for now: `formsEnabled` in `src/data/contact.ts` is `false`, so the pages render without the form (code kept). See [M6](roadmap/m6.md).
- **Styling:** one `global.css`, neutral grey palette, dark first, light via `theme-init.js` (stored in `localStorage`).
- **Redirect and search:** `/deploy` answers 301 to `/deploy/install` and `/rbl` (the old RBL page URL) to `/reputation` (`public/staticwebapp.config.json`, mirrored in `nginx.conf`). BitDefender is left out of the sitemap by the filter in `astro.config.mjs` and served with `X-Robots-Tag: noindex`.
- **Hosting:** headers and 404 rewrite in `public/staticwebapp.config.json`; `nginx.conf` mirrors them for local tests only.
- **Pipeline and ports:** see [Build, test and CI](build-and-ci.md).

## Preview deploy
- **Flow:** build `dist/`, take the token from `az staticwebapp secrets list`, then `swa deploy --env preview`. It publishes to the preview environment without touching production.
- **URL:** <https://purple-smoke-00bfca403-preview.westeurope.1.azurestaticapps.net>. The first test deploy is done (#19).

## Compared with v1.0.0
| | v1.0.0 (React) | now (Astro) |
|---|---|---|
| Stack | CRA, MUI | static Astro, 1-2 KB JS |
| Tests | none | hardened container, 9 Playwright scopes, scanners, Lighthouse |
| Deploy | Azure DevOps link | GitHub Actions, OIDC |
