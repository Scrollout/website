# Scrollout F1 website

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
| `make e2e` | Playwright (Chromium, Firefox, WebKit; desktop and mobile) in the official Playwright container: rendering, links, axe accessibility, theme, no email published |
| `make scan` | security scanners in pinned containers: npm audit, gitleaks, hadolint, Trivy, actionlint, zizmor. Reports in `reports/scan/` |
| `make lighthouse` | Lighthouse mobile and desktop against a budget (`make/lighthouse.mk`) |
| `make help` | lists every target |

In GitHub Actions the scan and Lighthouse targets also write their results to the job summary.

## CI/CD
`deploy.yml` runs on push and pull request to `main`: it builds the image, runs the container checks, tests and scanners, then (push to `main` only) deploys. Azure login is OIDC through the managed identity `sof1-website-uami-01`; no secrets are stored, only the repo variables `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`.

## Project docs
Working rules and the roadmap are in [docs/okf](docs/okf/index.md); start from [AGENTS.md](AGENTS.md).
