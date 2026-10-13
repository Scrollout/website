---
type: Runbook
title: Preview runbook
description: How to dispatch a preview, how to switch it off, and what to do if production is affected.
tags: [runbook, preview, ci]
status: stable
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T16:30:00Z }
---
**TL;DR:** `gh workflow run preview.yml -f source_ref=<branch>` builds that ref and publishes it to the SWA `preview` environment, noindex. Why and the rules: [DR-002](decisions/dr-002-previews.md).

- **Dispatch (owner-triggered):** `gh workflow run preview.yml --ref main -f source_ref=<branch, tag or sha>`. Run from `main`; from any other ref the build runs but `deploy` is skipped.
- **Result:** the job summary shows the preview URL; the deploy job ends with `make live-check` on it. One environment, overwritten by the next preview. Hostnames carry `X-Robots-Tag: noindex`.
- **First dispatch check (owner):** `az staticwebapp environment list -n sof1-website-webApp-01 -g sof1-website-rg-01 -o table` shows a `preview` build, and the `default` (live) build id is the one from before the dispatch. The job summary prints the same before and after, and the job fails if the live id changed (if the deploy role cannot list environments the summary says so; then check by hand).
- **Switch off:** disable the workflow in the Actions UI (or delete `preview.yml` on `main`). Nothing else holds a preview credential.
- **If the live site is affected:** follow the [release and rollback runbook](runbook-release-rollback.md), and revoke the token with `az staticwebapp secrets reset-api-key` (then fix the deploy path).
- **Azure changes:** deleting anything inside RG `sof1-website-rg-01` needs unlock, delete, relock; never add a credential subject with `environment:` or `pull_request` to the deploy identity.
