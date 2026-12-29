---
type: Decision
title: "DR-002: Previews from main by dispatch"
description: Previews are deployed by preview.yml on main, started by hand, to the one SWA environment preview, with no new credential.
tags: [decision, ci, preview, security]
status: deprecated
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T16:30:00Z }
---
**TL;DR:** *Deprecated 2026-12-29: `preview.yml` was removed; there is no preview workflow. The credential rules (no environment- or PR-bound subject, no `environment:` in jobs) still hold and are checked by `scripts/check-workflow-perms.py`.* Previews were deployed only by `preview.yml` on `main`, started by `workflow_dispatch` with a `source_ref`, to the single fixed SWA environment `preview`, using the existing `ref:refs/heads/main` credential on `sof1-website-uami-01`. No credential subject bound to an environment name or `pull_request` may exist on an identity holding the SWA Deployer role; no job uses `environment:`; no second UAMI, SWA or stored token. Supersedes DR-001 decision 3.

## Why
- The SWA deploy token and the identity's role reach the whole app, so any credential a PR job can obtain can overwrite the live site. Preview and live differ only by a CLI flag.
- The `main` credential is already trusted: only workflows running from `main` can use it, so only writers to `main` can start a preview.
- **Isolated:** the `build` job holds no token and no cache; it runs main's Dockerfile, Makefile and scripts, and the previewed ref is only the Docker build context, whose `RUN` steps run inside BuildKit, not on the runner. The `deploy` job never checks out `source_ref`; it takes the built files as data.
- **Not isolated:** the built files are untrusted content (they can ship any page or `staticwebapp.config.json` route to the preview URL, which is public and noindex), and a bad build can fill the runner's disk or time out. Anything that writes to `main` can change `preview.yml` itself.
- The runbook (removed with the workflow). Workflow rules are enforced by `scripts/check-workflow-perms.py`.

## Rejected
- **A. `environment:preview` credential, PR-triggered:** any same-repo branch's workflow could mint the token (private repo, environment rules and branch policy not enforceable on this plan).
- **B. `pull_request` subject credential:** same hole, plus fork-style code execution with a token.
- **C. Second identity or token for previews:** the SWA has one deployment token and one role scope; a second writer path with the same reach adds a credential without adding isolation.
- **D. Second SWA for previews:** not free-plan friendly, adds a domain and an identity to maintain.

## What would change it
- A public or Pro repo where environment rules and required reviewers are enforced: A with required reviewers.
- A second person with write access: C, with per-environment tokens.
- Azure issuing per-environment deployment tokens: use one scoped to `preview`.

## Consequences
- Preview is manual: `gh workflow run preview.yml -f source_ref=<ref>`. The PR gate has no Azure access ([CI checks](../ci-checks.md)).
- Repository variables `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` (plain variables, not secrets, not environment-scoped) are used by both `deploy.yml` and `preview.yml`; the token is fetched at run time and masked.
- Deleting anything in the RG needs unlock, delete, relock.
