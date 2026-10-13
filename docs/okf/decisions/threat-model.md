---
type: Decision
title: Threat model and accepted risks
description: Risks of the deploy path and hosting that are accepted, with controls and owner checks.
tags: [decision, security]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T14:00:00Z }
---
**TL;DR:** Anyone who can write to the repo can change the live site; the controls reduce, not remove, that. Context: [DR-001](dr-001-release.md).

## Accepted risks
| Risk | Note / controls |
|---|---|
| Any repo write principal means a live-site deploy | No branch protection verified |
| Long-lived Static Web App deployment token | Only revoke: `az staticwebapp secrets reset-api-key` |
| `preview.yml` on `main` is prod-capable code | Trust = writers to `main`. Isolated: the build job has no token or cache and only uses the ref as a Docker build context (runs inside BuildKit); the deploy job never checks it out. Not isolated: the built files themselves (untrusted preview content) ([DR-002](dr-002-previews.md)) |
| No credential subject may contain `environment:` or `pull_request` while the identity holds the Deployer role | Such a subject lets branch or PR workflows mint the deploy token; `check-workflow-perms.py` fails any `environment:` job |
| First-party build supply chain reaches visitors | CSP `script-src 'self'` does not stop first-party code. Controls: SHA-pinned actions, lockfile, `npm audit`, Trivy |
| HSTS without `includeSubDomains` or preload | Deliberate; widen only when all subdomains are HTTPS |
| `preview` environment is publicly reachable | Served at its `azurestaticapps.net` URL; keep it free of private content |
| Deploy job `if` ref check | An accident guard (a manual run on a topic branch cannot deploy), not a security control |

## Owner checks
* Repository collaborators and their roles.
* GitHub Apps with `contents:write`.
* Outstanding personal access tokens.
