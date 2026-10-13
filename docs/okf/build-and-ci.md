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
- **Checks and CI run:** e2e-parallel scopes, Lighthouse sharding and budgets, the CI workflow and latest run numbers: [CI checks](ci-checks.md).
- **Dependencies:** `make deps`, weekly in `deps.yml`: [dependency report](deps.md).
- **Azure auth:** OIDC, managed identity `sof1-website-uami-01`, federated credential for `refs/heads/main`, custom role limited to the Static Web App. No stored secrets.
- **Preview deploy:** see [architecture](architecture.md#preview-deploy). `pr.yml` runs the gate (`ci.yml`), reports it as the PR check `test` (green only if the gate is), then, for same-repo PRs, a `preview` job deploys the tested `dist/` there after the whole gate is green (not part of the gate, serialized by the `swa-preview` concurrency group) with `X-Robots-Tag: noindex`, smoke-checks it and keeps one PR comment (URL and smoke result). Its first step reads the variable `PREVIEW_DEPLOY` set on the GitHub environment `preview` (not a repo variable); until it is `true` no later step runs, so no Azure token is minted. **Enabling it widens trust:** the `environment:preview` credential lets any same-repo branch's workflow deploy to the SWA (the identity's role reaches the whole app), so turn it on only knowing that. One environment, overwritten by each push, so nothing to close. GitHub environments `preview` and `Production` exist (no rules yet).
- **OIDC subjects:** the current credential trusts `ref:refs/heads/main` only. A job with `environment: X` presents `environment:X` instead, so the owner must add federated credentials (same identity, issuer `https://token.actions.githubusercontent.com`) for `repo:mariusgologan/website:environment:preview` (exists: `github-mariusgologan-website-env-preview`) and `...:environment:Production` (only if the deploy job gets `environment: Production`, then the `main` credential stops matching it). The production deploy job has no environment yet, so it keeps working.
- **Releases:** tags on `main`; `v1.0.0` marks the old React site.
- **Worktrees:** one per stream under `../website-wt/<stream>` on branch `wt/<stream>`, cut from `redesign/astro`. Give each its own container and ports so runs never collide:

| Stream | Scope | `SITE_NAME` / `SITE_PORT` / `LH_PORT` |
|---|---|---|
| perf | Lighthouse, images, fonts, caching | `site-perf` / 4331 / 4341 |
| deps | astro 7 upgrade, scans, workflows | `site-deps` / 4332 / 4342 |
| content | Markdown pages, content facts | `site-content` / 4333 / 4343 |
| ui | navigation, header, forms, theme | `site-ui` / 4334 / 4344 |

  Example: `make run test SITE_NAME=site-ui SITE_PORT=4334`. Merge one branch at a time with `--no-ff` after merging `redesign/astro` into it and a green run.
