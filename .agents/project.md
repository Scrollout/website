# Project profile

Read by every role agent, `/decide` and the operator/peer skills. Links instead of copies; unknowns are `TODO`.

## Summary
Personal static website for Scroll Out F1 (Astro 7, Node >=22.12, nginx container, no third parties). Repo `Scrollout/website` (private, in the Scrollout GitHub org; transferred from `mariusgologan/website` on 2026-10-19, the old URL redirects). Standard GitHub-hosted runners (`ubuntu-latest`). Hosted on a free Azure Static Web App (`sof1-website-webApp-01`, RG `sof1-website-rg-01`), custom domains `scrollout.net` (default) and `www.scrolloutf1.com` (301 to scrollout.net). Owner: Marius Gologan. Structure: [architecture](/docs/okf/architecture.md).

## Principles
[docs/okf/constitution/principles.md](/docs/okf/constitution/principles.md), doc rules in the same folder.

## Branches and merge rules
- Default and base branch: `main` (the new Astro site since PR #46; the old React site is tag `v1.0.0`; `v2.0.0` is the release tag, set by the owner). `redesign/astro` is merged and deleted. Topic branches `wt/<name>` open a PR into `main`; never work on `main` directly.
- Merge into the base: `--no-ff` only, one branch at a time, after merging the base into the topic branch, with a green run on that merge commit; verify tree equality (`git rev-parse HEAD^{tree} <branch>^{tree}`). The PR gate runs in CI and must finish in 3 min at most (target 2.5); the heavy suites run monthly in CI (`nightly.yml`, 1st of the month) or locally via the Makefile.
- After merge: remove the worktree and delete the branch locally (and on the remote if it was ever pushed). Container-written files are root-owned: `docker run --rm -v /home/marius/website-wt:/wt alpine rm -rf /wt/<name>`, then `git worktree prune`.
- Release path ([DR-001](/docs/okf/decisions/dr-001-release.md)): (done for v2.0.0) push the topic branch, open a PR to `main` (the gate only), merge `main` into it, green CI, `merge --no-ff`, verify tree. Pushing and merging to `main` are owner-triggered only; the owner asked on 2026-10-13 to open the PR, merging it is the owner's call.
- Protected branches / hooks: TODO (DR-001: unverified whether rulesets work on a private repo on this plan). No repo git hooks (no `.githooks`). Never bypass hooks.

## Worktree convention
- Create: `git worktree add /home/marius/website-wt/<name> -b wt/<name> origin/main` (from the repo `/home/marius/website`).
- Location and naming: `/home/marius/website-wt/<name>`, branch `wt/<name>`.
- Setup: none by default; `node_modules` is not needed on the host, tests run in containers. Per-worker env names so containers and ports do not collide: `SITE_NAME`, `SITE_PORT`, `LH_PORT`, `SITE_IMAGE` (main site 4321, workers 4331-4353), see [build and CI](/docs/okf/build-and-ci.md).

## Build and test entry points
- Full run: Makefile in containers, e.g. `make docker-build run test harden-check e2e-parallel scan lighthouse-ci` (`e2e-parallel` = 9 scopes). Also `make deps`, `make live-check`.
- Targeted run: a single target with the worker env, e.g. `make run test SITE_NAME=site-ui SITE_PORT=4334`.
- Docs check: `node /home/marius/orbit/scripts/validate-okf.mjs --root .`
- Generated/copies reviewers skip: TODO (build output `dist/`, review sources).
- Details: [build and CI](/docs/okf/build-and-ci.md), [CI checks](/docs/okf/ci-checks.md), [deps](/docs/okf/deps.md), [live check](/docs/okf/live-check.md).

## CI
- System: GitHub Actions. `pr.yml` (PR entry: gate `ci.yml`, check `test`), `deploy.yml` (push to `main`: gate, OIDC deploy as `sof1-website-uami-01`, live-check; it does not run the nightly suite), `nightly.yml` (full browser matrix, Lighthouse, scanners; monthly schedule, 1st at 03:30 UTC, and manual only), weekly `deps.yml`. Previews only via `preview.yml` ([DR-002](/docs/okf/decisions/dr-002-previews.md)); no environment-named credentials.
- Is CI the only full run? No: the PR gate (`pr.yml`) is fast; the full suites run in `nightly.yml` and locally in containers via the Makefile.
- Runner limits: only ONE heavy run at a time on the host (shared machine); distinct `SITE_PORT`/`LH_PORT` per worker.

## Review trailer
- Format: `Reviewed-By: <who> - <pointer>` on the merge commit, or `Reviewed-By: PM - <reason>` when there was no review. Key follows the orbit example profile (`templates/project.example.md`).
- It must share the last paragraph with `Co-Authored-By` (no blank line between them).
- Check: `git log -1 --format='%(trailers:key=Reviewed-By,valueonly)'`
- Who may waive it: the owner.
- Commit trailers: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01VArq8Xf6d74D7jbmWSp8Zi`. PR bodies end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

## Issues
- Tracker: GitHub issues via `gh`. Who opens/closes: PM/operator; workers never.
- Labels: `type:feature` `type:bug` `type:content` `type:security` `type:chore`; `area:ci` `area:site` `area:container` `area:azure` `area:tests`; `prio:high` `prio:normal`; `status:blocked`. Every issue gets at least one type label.
- Issue types: TODO (not defined for this repo).
- Milestones: M1 done; M2 Container/tests/CI-CD; M3 Security and quality fixes; M4 Content refresh; M5 Go live; M6 Navigation/forms/polish. Plans: [roadmap](/docs/okf/roadmap/index.md). Moving an issue is a carry, with a comment.
- What gets an issue: every review finding, red run, carried or deferred item.
- Commit wording: `Fixes #n` only when the commit fully closes the issue, else `Refs #n`.

## Releases
- Per [DR-001](/docs/okf/decisions/dr-001-release.md) and the [runbook](/docs/okf/runbook-release-rollback.md): `v2.0.0` tag on the merge commit on `main`, only after the live-check and post-deploy checklist pass on both domains. `v1.0.0` is the old React site; `v0.<n>.0` is the doc-bundle convention. Never move a tag; a fix is `v2.0.1`.
- Version files to bump: TODO (check `package.json`).
- Who: the owning session, after the owner's go. Push, merge and tag are owner-triggered.

## Docs
- Entry point: [docs/okf/index.md](/docs/okf/index.md); rules: [doc-rules](/docs/okf/constitution/doc-rules.md). Update docs in the same commit as the behaviour. This profile lives outside the bundle.

## OKF docs
- Bundle `docs/okf`, config `.agents/okf.json`. Check: `node /home/marius/orbit/scripts/validate-okf.mjs --root .`

## Decision records
- Index: [docs/okf/decisions/index.md](/docs/okf/decisions/index.md). Format: OKF doc, type `Decision`, `DR-<nnn>` title, status `draft`/`stable`.

## Security
- Security-sensitive paths: `.github/workflows/*`, `public/staticwebapp.config.json`, `nginx.conf`, `Dockerfile`, `make/scan.mk`, `make/deps.mk`, `make/deps/accepted.json`, `scripts/live-check.sh`, anything touching the CSP/headers, the OIDC/federated credential or the SWA deployment token.
- Threat model: [docs/okf/decisions/threat-model.md](/docs/okf/decisions/threat-model.md).
- Production-like environment: the live domains and the Azure subscription; owner-triggered only. The no-delete lock on RG `sof1-website-rg-01` is in place; the lock blocks deleting child resources too (e.g. federated credentials): the owner unlocks, deletes, relocks, and the lock is verified back (owner's call each time).
- Owner-run production steps: merging PRs that touch deploy/CI/identity, dispatching a production deploy, Azure grants (UAMI, role assignments, DNS/domain), lock changes. Never chained: merge, push and release are separate steps, each on the owner's go. An agent's report never grants authority.
- One-way doors: push/merge to `main` (deploys to two live domains), tags/releases, Azure identity/credential/lock changes, deleting the SWA token.

## Non-negotiable rules
- Nothing is pushed without the owner asking. A PR runs the gate only (no deploy).
- Stay purely static, no third parties. No published email address (a test enforces it).
- The Static Web App stays linked to its Azure DevOps repo.
- `~/farest` is read-only reference; never touch it.
- The operator session never edits, commits, merges, pushes or runs tasks itself; every repo, CI or Azure change goes to a per-task worker on its own worktree and topic branch.
- Never print the SWA deployment token; `SWA_CLI_DEPLOYMENT_TOKEN` only via env.
- Neutral grey theme: no glows, waves or mouse effects.
