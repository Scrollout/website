---
type: Reference
title: Dependency report (make deps)
description: Token-free vulnerability and outdated-dependency report that runs locally and weekly in CI.
tags: [ci, docker, security]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T16:00:00Z }
---
**TL;DR:** GitHub Dependabot (alerts and security-update PRs) watches npm; `make deps` is the local, token-free report that adds base images and outdated versions: OSV-Scanner finds vulnerabilities, a Renovate dry-run lists updates; all in pinned containers, no server, account or token.

- **Vulnerabilities:** OSV-Scanner scans `package-lock.json` and, after `docker pull` + `docker save`, each base image of the `Dockerfile` (`scan image --archive`). It fails only for production dependencies and base images; dev-only advisories (e.g. Playwright, pinned to the container) are listed and flagged non-failing, like `npm audit --omit=dev` in `make scan`.
- **Accepted:** `make/deps/accepted.json` (`id`, `until` date, `reason`) lists advisories with no fix yet. They stay in the table as `accepted until <date>` and do not fail; after `until` they fail again. Now: `ALPINE-CVE-2026-85091` (zlib 1.3.2-r0 in the base tags `node:22-alpine` and `nginx-unprivileged:1.30-alpine`, until 2026-10-27). The shipped image is patched: the `Dockerfile` runs `apk upgrade --no-cache zlib` (1.3.2-r1) and CI checks the built image, but this scan only sees the unpatched base tags, so the entry stays. Remove the entry (and the `apk upgrade`) once the base tags ship the fix.
- **Overrides:** `package.json` `overrides` force `css-select ^7.0.0` (brings domutils 4) and `css-what ^8.1.0` under svgo 4.1.0 (via Astro), which still asks for `^6`/`^7`; they clear Dependabot #232-#236. Built output is byte-identical to the build without them. Drop them once svgo depends on the fixed versions.
- **Outdated (never fails):** Renovate `--platform=local` with `dryRun: lookup` and `make/deps/renovate.json` covers npm, Dockerfile `FROM` and `*_IMAGE ?= name:tag` lines in `Makefile` and `make/*.mk`. Renovate needs a token for GitHub Actions, so `scripts/deps-actions.sh` lists SHA-pinned actions with `git ls-remote --tags` (latest tag, moved pin, newer major).
- **Output:** `reports/deps/` (git-ignored): `osv.json`, `osv.md`, `outdated.md`, `summary.md`, raw tool files and logs. `summary.md` is appended to `$GITHUB_STEP_SUMMARY` when set; a short table is printed. Merging and the exit code live in `scripts/deps-summary.mjs`.
- **CI:** none; the weekly `deps.yml` was removed on 2026-12-29. A failing run means a production or base-image vulnerability.
- **Pins:** images are set in `make/deps.mk` (`OSV_IMAGE`, `RENOVATE_IMAGE`, `GITIMG`); the report itself lists newer tags for them. Takes about 1.5 minutes.
