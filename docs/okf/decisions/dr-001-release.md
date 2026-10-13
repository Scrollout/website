---
type: Decision
title: "DR-001: Ship the Astro redesign via topic-branch PR"
description: Topic-branch PR, no-ff merge, CLI rollback, tag after verification.
tags: [decision, release]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T14:00:00Z }
---
**TL;DR:** Ship via topic-branch PR and `merge --no-ff`, roll back with the CLI, tag `v2.0.0` only after the post-deploy checks pass on both domains. The `preview` rehearsal passed on 2026-10-13; status stays `draft` until the production rollback command and the `reset-api-key` test with the lock on are run. Steps: [runbook](/runbook-release-rollback.md). Risks: [threat model](threat-model.md).

## Decisions
Decided by /decide; the tech lead adopted all five (confidence high to medium).
1. **Tags.** `v2.0.0` goes on the merge commit on `main`, only after the post-deploy checklist passes on both domains. `v1.0.0` is the old React site; `v0.<n>.0` stays the doc-bundle convention. A tag is never moved; a fix is `v2.0.1`.
2. **Branch and merge.** Push `redesign/astro` as a topic branch and open a PR (PR runs execute the ci.yml gate only, no deploy). Merge `main` into the branch, wait for green CI, `merge --no-ff`, verify tree equality, at a quiet time with the owner present. Merge only after the remaining e2e tests pass with unchanged intent. Push, merge and tag stay owner-triggered.
3. **No PR preview deploys** in the workflow. *Superseded by [DR-002](dr-002-previews.md): previews exist, but only by dispatch from `main`, never from PRs.* The manual `preview` environment is refreshed just before the merge.
4. **Caching and HSTS.** The Static Web App default HTML cache (`public, must-revalidate, max-age=30`) and HSTS stay. The nginx test container differs on purpose (no-cache, no HSTS); nobody should "fix" it.
5. **Access.** The old federated credential `github-mariusgologan-website-master` is deleted (done, verified: only `-main` remains). The resource-group lock `sof1-website-rg-01` was removed by the owner; restoring it is the owner's call. Suggestion: restore after the rollback rehearsal, then test `az staticwebapp secrets reset-api-key` once with the lock on.

## Other
* `/support` stays 404 unless real inbound traffic is found; then 301 to the matching new page.

## Revisit when
* a second write principal is added;
* the deploy token leaks;
* branch protection becomes available (unverified whether rulesets or branch protection work on a private repo on this plan; owner to check).
