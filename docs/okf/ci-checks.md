---
type: Reference
title: CI checks (e2e, Lighthouse, workflow)
description: Parallel e2e scopes, Lighthouse sharding and budgets, the CI workflow and the latest run numbers.
tags: [ci, e2e, lighthouse]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T12:00:00Z }
---
**TL;DR:** `make e2e-parallel` and `make lighthouse` run sharded containers sized to the host; ``nightly.yml` runs them in CI as parallel jobs. Overview: [build and CI](build-and-ci.md).

- **Parallel e2e:** `make/e2e-parallel.mk` runs one container per scope, each with `E2E_WORKERS=2` and `E2E_CPUS` = min(1.3, host CPUs) (9 scopes fit 12 cores); both can be overridden by env. CPU limits accept decimals. Slow specs set their own timeouts. Specs emulate reduced motion ([why](roadmap/m6.md#e2e-stability)). CSS is built with `cssTarget` Safari 15 so `-webkit-backdrop-filter` survives minification; `backdrop-filter` values are literals, as WebKit ignores `var()` in the prefixed property.
- **CI:** three workflows. `ci.yml` (PR gate, under 3 min): `container` (build image, harden-check, page probe, dist for deploy) and `e2e` (Chromium desktop and mobile, 2 shards each, Playwright on the runner with cached browsers, site served by the production nginx config), aggregate `test`. `nightly.yml` (schedule, manual, after deploy): every scope and device (`E2E_SHARD` splits big ones), Lighthouse in 4 jobs (`LH_JOB_INDEX/LH_JOB_COUNT`), scan; one issue opened or updated on failure; never blocks a PR or a deploy. `deploy.yml` (push to `main`): calls `ci.yml`, deploys the tested `dist/`, runs `make live-check`, then calls `nightly.yml`. Pinned actions, `concurrency` cancels superseded PR runs only, per-job timeouts, reports as artifacts.
- **Latest CI run:** scan, e2e (9 scopes, ~5.5 min) and Lighthouse (12 pages, ~2.5 min) green; details in the log.
- **Lighthouse (whole site, fast):** `make lighthouse` audits every page in the sitemap (13) on mobile and desktop. Pages are split into 4 shards, each in its own container pinned to 2 CPUs (`scripts/lighthouse-site.sh`), 1 run per page; only the pages that missed a budget are repeated once with 3 runs and judged on the median, so noise does not fail the build but real regressions do. A shard whose log names fewer pages than it counts is repeated whole; a repeat with no results keeps the 1-run ones and says so under Notes in the summary. Goal: a few minutes on a quiet machine; if slower, rerun alone, never loosen budgets. Each shard is capped by `LH_TIMEOUT` (300 s). `make lighthouse-quick` does 3 representative pages. Run it once per merge and in CI, alone on the machine; never in a retry loop.
