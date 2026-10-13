---
type: Reference
title: Build, test and CI
description: How the site is built, tested in a hardened container, scanned and deployed.
tags: [ci, docker, azure]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T12:00:00Z }
---
**TL;DR:** `make` drives everything locally and in CI; the tested image's `dist/` is what gets deployed to the free Static Web App.

- **Stack:** Astro 7 static site (Node >=22.12, sharp 0.35, TypeScript 6, Playwright 1.64.0 (pinned in `Makefile`), `npm audit` clean), `dist/` output; config in `astro.config.mjs`, hosting headers in `public/staticwebapp.config.json`.
- **Container:** `Dockerfile` builds `dist/` and serves it with `nginx-unprivileged` (uid 101, port 8080). Used for testing only; Static Web Apps cannot run containers.
- **Targets:** `run`, `test`, `harden-check`, `e2e` (Playwright container) in `Makefile`; `e2e-parallel` in `make/e2e-parallel.mk`; `scan` in `make/scan.mk`; `lighthouse` in `make/lighthouse.mk`. `make help` lists all.
- **Parallel e2e:** `make/e2e-parallel.mk` runs one container per scope, each with `E2E_WORKERS=2` and `E2E_CPUS` = min(1.3, host CPUs) (9 scopes fit 12 cores); both can be overridden by env. CPU limits accept decimals. Slow specs set their own timeouts. Specs emulate reduced motion ([why](roadmap/m6.md#e2e-stability)). CSS is built with `cssTarget` Safari 15 so `-webkit-backdrop-filter` survives minification; `backdrop-filter` values are literals, as WebKit ignores `var()` in the prefixed property.
- **CI:** `.github/workflows/deploy.yml` on `main` runs the checks on a docker-in-runner, sizes parallelism from `nproc` (`E2E_CPUS` cores/9 in 0.5-1.3, `E2E_WORKERS` 1 under 12 cores, `LH_SHARDS` cores/2 up to 4), runs every check even if one failed, writes results and elapsed times to the step summary, uploads reports even on failure, then deploys the tested image's `dist/` on push.
- **Dependencies:** `make deps`, weekly in `deps.yml`: [dependency report](deps.md).
- **Azure auth:** OIDC, managed identity `sof1-website-uami-01`, federated credential for `refs/heads/main`, custom role limited to the Static Web App. No stored secrets.
- **Latest CI run:** scan, e2e (9 scopes, ~5.5 min) and Lighthouse (12 pages, ~2.5 min) green; details in the log.
- **Preview deploy:** see [architecture](architecture.md#preview-deploy). Not in the workflow (free-plan limits, owner's decision); option: per-PR upload, closed with the PR.
- **Releases:** tags on `main`; `v1.0.0` marks the old React site.
- **Worktrees:** one per stream under `../website-wt/<stream>` on branch `wt/<stream>`, cut from `redesign/astro`. Give each its own container and ports so runs never collide:

| Stream | Scope | `SITE_NAME` / `SITE_PORT` / `LH_PORT` |
|---|---|---|
| perf | Lighthouse, images, fonts, caching | `site-perf` / 4331 / 4341 |
| deps | astro 7 upgrade, scans, workflows | `site-deps` / 4332 / 4342 |
| content | Markdown pages, TODO(confirm) facts | `site-content` / 4333 / 4343 |
| ui | navigation, header, forms, theme | `site-ui` / 4334 / 4344 |

  Example: `make run test SITE_NAME=site-ui SITE_PORT=4334`. Merge one branch at a time with `--no-ff` after merging `redesign/astro` into it and a green run.
- **Lighthouse (whole site, fast):** `make lighthouse` audits every page in the sitemap (13) on mobile and desktop. Pages are split into 4 shards, each in its own container pinned to 2 CPUs (`scripts/lighthouse-site.sh`), 1 run per page; only the pages that missed a budget are repeated once with 3 runs and judged on the median, so noise does not fail the build but real regressions do. A shard whose log names fewer pages than it counts is repeated whole; a repeat with no results keeps the 1-run ones and says so under Notes in the summary. Goal: a few minutes on a quiet machine; if slower, rerun alone, never loosen budgets. Each shard is capped by `LH_TIMEOUT` (300 s). `make lighthouse-quick` does 3 representative pages. Run it once per merge and in CI, alone on the machine; never in a retry loop.
