---
okf_version: "0.2"
---
# website knowledge bundle (OKF v0.2)

Load an area index, then **one** doc. Do not load whole folders.

* [Constitution](constitution/index.md) - working principles and doc rules. Load before writing code or docs.
* [Roadmap](roadmap/index.md) - the milestones in order and one plan per milestone. Load to see what is planned, in progress or done.
* [Decisions](decisions/index.md) - release decision DR-001, previews DR-002 and the threat model. Load when releasing or changing deploy access.
* [Preview runbook](runbook-preview.md) - dispatching and switching off previews. Load when previewing a branch.
* [Release and rollback runbook](runbook-release-rollback.md) - release, rollback rehearsal, token reset and post-deploy checks. Load when releasing or rolling back.
* [Website architecture](architecture.md) - structure, build, test and hosting flow with a diagram. Load to understand how the pieces fit.
* [Build, test and CI](build-and-ci.md) - container, Makefile targets, scanners and the deploy workflow. Load when changing the build, tests or pipeline.
* [CI checks](ci-checks.md) - parallel e2e, Lighthouse sharding and budgets, the CI workflow and latest run. Load when tuning or debugging e2e, Lighthouse or CI timing.
* [Dependency report](deps.md) - `make deps`: OSV-Scanner vulnerabilities and Renovate dry-run updates, weekly in CI. Load when checking or updating dependencies.
* [Live check](live-check.md) - `make live-check`, the curl smoke test of deployed URLs. Load when verifying a preview or production deploy.
* [Change log](log.md) - newest-first bundle history. Load to see what changed in the docs.
