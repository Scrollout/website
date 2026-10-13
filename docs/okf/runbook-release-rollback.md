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
* Check out `1396a77` in a scratch directory outside the repo and build it.
* Record `sha256` of the result and keep the dist. The old repo has no `staticwebapp.config.json`, so this build is complete as is.

## Rehearse on `preview` (owner-triggered)
* Put the token in the environment only: `export SWA_CLI_DEPLOYMENT_TOKEN=$(az staticwebapp secrets list -n sof1-website-webApp-01 -g sof1-website-rg-01 --query properties.apiKey -o tsv)`. Never pass it in argv, print it, or write it to history or files.
* `swa deploy` the old dist to `preview`, then check deep links: `/deploy` and `/nope` return 404, as the old site did.
* Redeploy the new build to `preview`.

## Production rollback (owner-triggered)
1. Fast: `swa deploy` the kept old dist to production.
2. Durable: `git revert -m 1 <merge>` on `main`, push.
3. Before re-merging the branch, revert the revert, or the changes will not return.

## Token compromise (owner-triggered)
* `az staticwebapp secrets reset-api-key -n sof1-website-webApp-01 -g sof1-website-rg-01`, store the new token, then confirm the old token is refused.

## Post-deploy checklist
Run on both `scrollout.net` and `www.scrolloutf1.com`:
* `/`, two deep links, the 404 page
* `/favicon.ico`, `/robots.txt`, `/sitemap-index.xml`
* canonical host is `https://scrollout.net/`
* HSTS header present
* `/deploy` returns 301, `/support` returns 404

Then tag `v2.0.0` on the merge commit (owner-triggered).
