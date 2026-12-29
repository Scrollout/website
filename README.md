# Scrollout F1 website

[![Test and deploy](https://github.com/Scrollout/website/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Scrollout/website/actions/workflows/deploy.yml)

Static [Astro](https://astro.build) site for <https://scrollout.net>, hosted on a free Azure Static Web App (`sof1-website-webApp-01`) and deployed from `main` by `.github/workflows/deploy.yml`.

## Develop
```bash
make install   # npm ci
make dev       # http://localhost:4321
make build     # type-check + static build into dist/
```
Pages are Markdown in `src/pages/` (layout `src/layouts/Markdown.astro`); the home page is `src/pages/index.astro` with data in `src/data/`. Search the source for `TODO(confirm)` for facts still to check against the current release.

## Run and test in a container
The site is served by rootless nginx (uid 101, read-only filesystem, all capabilities dropped, no-new-privileges). Static Web Apps cannot run containers, so the container is for testing: CI publishes the `dist/` taken out of the tested image.

| Target | What it does |
|---|---|
| `make run` / `make stop` / `make logs` | build and run the hardened container on `127.0.0.1:$(SITE_PORT)` |
| `make test` | curl probes: pages, trailing slashes, headers, 404 |
| `make harden-check` | asserts the running container is rootless and locked down |
| `make e2e` | Playwright (Chromium, Firefox, WebKit; desktop and mobile) in one Playwright container: rendering, links, axe accessibility, theme, no email published |
| `make e2e-parallel` | 9 scopes (desktop, mobile, firefox, webkit, iphone, pixel, ipad, laptop, wide), each in its own container, against the one running site (`make/e2e-parallel.mk`) |
| `make scan` | security scanners in pinned containers: npm audit, gitleaks, hadolint, Trivy, actionlint, zizmor. Reports in `reports/scan/` |
| `make lighthouse` | Lighthouse on every page of the sitemap (13), mobile and desktop, in 4 parallel shards, against a budget (`make/lighthouse.mk`); `make lighthouse-quick` audits 3 pages, `make lighthouse-ci` runs the site, audits it and stops it |
| `make help` | lists every target |

In GitHub Actions the scan and Lighthouse targets also write their results to the job summary.

## Forms
Safe Senders and Reputation have a static request form: `mailform.js` builds a `mailto:` in the browser. There is no reply-to field; the visitor's email app sends from their own address. No address is published in the HTML.

## Pages left out of search
BitDefender (`/deploy/bitdefender`) is reachable but out of the menu and the sitemap, and served with `X-Robots-Tag: noindex`. `/deploy` redirects (301) to `/deploy/install`, `/rbl` to `/reputation`.

## CI/CD
`ci.yml` is the pull-request gate (container checks, Chromium e2e); `deploy.yml` runs on push to `main`: the gate, then the OIDC deploy and a live check; the full browser matrix, Lighthouse and scanners run locally via the Makefile. Azure login is OIDC through the managed identity `sof1-website-uami-01` (federated credential subject `repo:Scrollout@231245094/website@325265396:ref:refs/heads/main`, the org and repo IDs are there because the repo uses GitHub's immutable OIDC subject); no secrets are stored, only the repo variables `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`. Details: [CI checks](docs/okf/ci-checks.md).

## Project docs
Working rules and the roadmap are in [docs/okf](docs/okf/index.md); start from [AGENTS.md](AGENTS.md).
