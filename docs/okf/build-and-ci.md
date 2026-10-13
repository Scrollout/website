---
type: Reference
title: Build, test and CI
description: How the site is built, tested in a hardened container, scanned and deployed.
tags: [ci, docker, azure]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T12:00:00Z }
---
**TL;DR:** `make` drives everything locally and in CI; the tested image's `dist/` is what gets deployed to the free Static Web App.

- **Stack:** Astro 5 static site, `dist/` output; config in `astro.config.mjs`, hosting headers in `public/staticwebapp.config.json`.
- **Container:** `Dockerfile` builds `dist/` and serves it with `nginx-unprivileged` (uid 101, port 8080). Used for testing only; Static Web Apps cannot run containers.
- **Targets:** `run`, `test`, `harden-check`, `e2e` (Playwright container) in `Makefile`; `scan` in `make/scan.mk`; `lighthouse` in `make/lighthouse.mk`. `make help` lists all.
- **CI:** `.github/workflows/deploy.yml` on `main` runs the checks on a docker-in-runner, writes the GitHub step summary, then deploys on push.
- **Azure auth:** OIDC, managed identity `sof1-website-uami-01`, federated credential for `refs/heads/main`, custom role limited to the Static Web App. No stored secrets.
- **Releases:** tags on `main`; `v1.0.0` marks the old React site.
- **Worktrees:** one per stream under `../website-wt/<stream>` on branch `wt/<stream>`, cut from `redesign/astro`. Give each its own container and ports so runs never collide:

| Stream | Scope | `SITE_NAME` / `SITE_PORT` / `LH_PORT` |
|---|---|---|
| perf | Lighthouse, images, fonts, caching | `site-perf` / 4331 / 4341 |
| deps | astro 7 upgrade, scans, workflows | `site-deps` / 4332 / 4342 |
| content | Markdown pages, TODO(confirm) facts | `site-content` / 4333 / 4343 |
| ui | navigation, header, forms, theme | `site-ui` / 4334 / 4344 |

  Example: `make run test SITE_NAME=site-ui SITE_PORT=4334`. Merge one branch at a time with `--no-ff` after merging `redesign/astro` into it and a green run. Measure Lighthouse alone: it is CPU-sensitive.
- **Lighthouse time-box:** `make lighthouse-quick` (3 pages, 1 run, a few minutes) while developing; the full `make lighthouse` (7 pages, 3 runs, both form factors, about 10 minutes) only once per merge and in CI, alone on the machine. Every run is capped by `LH_TIMEOUT` (default 900 s).

