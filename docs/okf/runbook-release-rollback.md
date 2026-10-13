---
type: Runbook
title: Release and rollback runbook
description: Pre-merge checks, old-site build, rollback rehearsal, production rollback, token reset and post-deploy checks.
tags: [runbook, release]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T14:00:00Z }
---
**TL;DR:** Check, merge, verify both domains, then tag. Roll back by deploying the kept old build, then revert on `main`. Steps marked *owner-triggered* push, merge, tag or change Azure. Why: [DR-001](decisions/dr-001-release.md).

## Pre-merge checklist
* Remaining e2e tests pass, intent unchanged.
* `main` merged into the branch; CI green on that commit.
* `preview` environment refreshed (owner-triggered).
* Old dist built and rehearsal passed (below).
* Quiet time, owner present.

## Build the old dist (outside the repo)
* Check out `1396a77` in a scratch directory outside the repo; build in `node:16-slim`. `npm ci` fails (lockfile out of sync, type-fest 0.11.0 vs 0.13.1), so run `npm install --no-audit --no-fund`, then `CI=false npm run build`.
* Result (2026-10-13): `build/` has 25 files, 3.5 MB, kept at `~/rollback/old-dist` (not committed).
* Checksum in `~/rollback/old-dist.sha256`; file names contain spaces, so use null separators: `find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum` = `3fef8ac8ab391cf84ac3668091d44335746c674401534c42b9439069cae371c2`.
* The old repo has no `staticwebapp.config.json`, so SWA defaults apply (no SPA fallback).

## Rehearse on `preview` (owner-triggered)
* Put the token in the environment only: `export SWA_CLI_DEPLOYMENT_TOKEN=$(az staticwebapp secrets list -n sof1-website-webApp-01 -g sof1-website-rg-01 --query properties.apiKey -o tsv)`. Never pass it in argv, print it, or write it to history or files. Pass piped output through a redaction filter.
* Deploy with `@azure/static-web-apps-cli@2.0.2` in `node:22-slim`. ALL of these are needed:
  * `DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1` (the StaticSitesClient binary aborts without ICU);
  * `git` installed in the container;
  * working directory is not the artifact folder (for example `git init`, then `cd /work`);
  * the dist copied to a writable folder;
  * the token only via `SWA_CLI_DEPLOYMENT_TOKEN`.
* Without these the CLI exits 0 and prints nothing after "Preparing deployment" while nothing is deployed. Verify by `curl`, not by exit code. Success prints `Project deployed to <url>`.
* Rehearsal result (2026-10-13, passed): old dist on `preview` served the old site (title "Scrollout - Free email gateway"); `/deploy` and `/nope` 404; `/favicon.ico`, `/robots.txt`, `/manifest.json` 200. The new build was put back and verified: `/deploy` 301, `/deploy/bitdefender` 200 with noindex, `/support` 404, no "Your email for the reply".

## Production rollback (owner-triggered)
1. Fast: the same script and container setup, deploying the kept old dist to production with `--env production` (flag name from the CLI docs, unverified; not yet run). Verify by `curl`.
2. Durable: `git revert -m 1 <merge>` on `main`, push.
3. Before re-merging the branch, revert the revert, or the changes will not return.

## Token compromise (owner-triggered)
* `az staticwebapp secrets reset-api-key -n sof1-website-webApp-01 -g sof1-website-rg-01`, store the new token, then confirm the old token is refused. Not yet run; also test once with the resource-group lock restored.

## Post-deploy checklist
Run `make live-check` ([live check](live-check.md)); it automates the list below. It covers `scrollout.net` fully and checks that `www.scrolloutf1.com` 301s to it:
* `/`, two deep links, the 404 page
* `/favicon.ico`, `/robots.txt`, `/sitemap-index.xml`
* canonical host is `https://scrollout.net/`
* HSTS header present
* `/deploy` returns 301, `/support` returns 404

Then tag `v2.0.0` on the merge commit (owner-triggered).
