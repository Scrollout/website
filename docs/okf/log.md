# Directory Update Log

## 2026-12-29
* GitHub Actions pins moved to their Node 24 majors (checkout v7.0.1, setup-node v7.2.0, cache v6.1.0, upload-artifact v7.0.2, download-artifact v8.0.2, azure/login v3.1.1), clearing the "Node.js 20 is deprecated" run warnings; actionlint and zizmor clean.
* Repo made public; GitHub CodeQL default setup, Dependabot alerts and security updates, secret scanning with push protection and private vulnerability reporting enabled. Workflows `nightly.yml`, `preview.yml` and `deps.yml` removed (all unused: two disabled, previews last run 2026-10-13); the full suites and `make deps` stay local. `check-workflow-perms.py` keeps only the permission and no-`environment:` rules; DR-002 deprecated, preview runbook deleted ([CI checks](ci-checks.md), [deps](deps.md)).
* Dependabot #232-#237 cleared: semver 7.8.5 -> 7.8.6 (lockfile only); `overrides` force css-select 7 / domutils 4.1.2 and css-what 8.1.0 under svgo 4.1.0 ([deps](deps.md)); `npm audit` clean, built site identical to `main`.

## 2026-11-19
* Astro 7.3.8 -> 7.4.13 (range `^7.4.13`) clears Dependabot alerts #230 (image endpoint file read, @astrojs/node only) and #231 (XSS via dynamic tag names); lockfile refreshed, `npm audit` clean.
* Orbit removed (it no longer exists): no `validate-okf.mjs` docs check in `AGENTS.md`, the doc rules and the project profile; `.agents/okf.json` and the `orbit@scrollout` plugin setting (`.claude/settings.json`) deleted.
* Request forms (email) on `/safe-senders` and `/reputation` disabled, not removed: `formsEnabled = false` in `src/data/contact.ts`; the form e2e tests skip and a test checks the forms are absent ([architecture](architecture.md)).

## 2026-11-10
* Lockfile: undici 8.12.4 and fast-uri 3.1.9 clear 12 npm advisories; Node engines `>=22.19.0` (undici 8 needs it); the gate's Playwright browser cache is keyed on the Playwright version instead of the lockfile, and e2e jobs get 12 minutes, after a cold Chromium download hit the 8-minute limit ([build and CI](build-and-ci.md)).

## 2026-10-19
* Full checks (`nightly.yml`) run monthly instead of nightly: cron `30 3 1 * *`, workflow and failure issue renamed to "Monthly full checks" ([CI checks](ci-checks.md)).
* `/rbl` redirects (301) to `/reputation` in `public/staticwebapp.config.json` and `nginx.conf`, covered by the redirect e2e test ([architecture](architecture.md)).

## 2026-10-13
* Visual review #42 verified on the built site (1280 and 390, dark and light): items 1-3, 4, 6, 7, 8 and the Safe Senders inputs were already fine or capture artifacts; fixed the Download card (two columns), the mobile docs menu (pills wrap instead of clipping), and the warning callout border (neutral grey, was yellow); three new design specs ([M6](roadmap/m6.md), Refs #42).
* zlib patched in the shipped image (`apk upgrade --no-cache zlib` in the runtime stage, 1.3.2-r1; build stage left as is, it does not ship); the gate checks the built image; `make deps` still flags the unpatched base tags, so the accepted entry stays with a new reason ([deps](deps.md), Refs #43).
* `.agents/project.md`: owner rules recorded (operator never acts itself, owner-run production steps never chained, gate 3 min max, RG lock handling for child resources, previews only via `preview.yml`, `deploy.yml` without nightly).
* CI trimmed: `deploy.yml` no longer calls `nightly.yml` after every deploy (the `full` job is gone; the nightly suites run on schedule and by hand), so `nightly.yml` lost its `workflow_call` trigger; gate, deploy and live check unchanged ([CI checks](ci-checks.md)).
* `scripts/test-check-workflow-perms.py`: 12 negative and positive tests for the workflow checker, run in the gate's first step ([CI checks](ci-checks.md)); the checker resolves called workflows by file name so it works on any directory.
* Review fixes for `preview.yml`: the build job runs main's Dockerfile on the previewed ref as build context (no cache, no token); the checker parses YAML and allows `inputs` only in the source checkout `ref`, requires the literal `deployment_environment: preview` and the main-only `if`; the smoke check asserts noindex and the job compares the live build id before and after; `e2e` needs `container`; docs list the six workflows.
* DR-002 (previews from `main` by dispatch) and [preview runbook](runbook-preview.md) added; `preview.yml` builds a `source_ref` read-only and deploys it to the SWA `preview` environment from `main`; `check-workflow-perms.py` enforces the rules; threat-model rows added; DR-001 decision 3 marked superseded.
* Preview job removed from the PR workflow (the `environment:preview` credential is deleted; no `id-token` or write permissions on pull requests); `pr.yml` keeps the `ci` call and the check `test`; previews wait for DR-002. `.agents/project.md` brought up to date (default branch `main` with the new site, RG delete lock in place).
* `pr.yml` reports the PR check under the name `test` again (aggregate of the called gate); the preview comment is also updated when the deploy fails.
* Review fixes for the preview deploy: it moved out of `ci.yml` (whose called-workflow permissions broke `deploy.yml`) into `pr.yml`, which runs the gate and then the preview; `PREVIEW_DEPLOY` is read from the `preview` environment in the first step; `scripts/check-workflow-perms.py` runs in the gate to catch permission mismatches between callers and called workflows.
* Preview deploy added to the PR workflow (`preview` job in `ci.yml`, off by default via `PREVIEW_DEPLOY`), OIDC subject requirements recorded in [build and CI](build-and-ci.md).
* Nightly follow-ups: `/deploy/configure` screenshots use a 720 px `srcset` variant so the page is ~160 KB (budget 200 KB kept, Fixes #52, `scripts/optimize-images.mjs` emits it); the two WebKit specs that stall under software rendering (theme toggle, mobile tab bar scroll) are `test.fixme` for WebKit with the cause recorded (Refs #51); other browsers keep them. `redesign/astro` deleted locally.
* `scrollout.net` is the default SWA domain and `www.scrolloutf1.com` 301s to it: `scripts/live-check.sh` now requires that 301 (with `Location` on scrollout.net) for `/` and `/safe-senders` instead of the NOTE line; docs updated ([live check](live-check.md)).
* CI reshaped (Refs #47, #48, #49): `ci.yml` is the fast PR gate, heavy suites moved to `nightly.yml`, `deploy.yml` calls both and adds a live check; Lighthouse Chrome path and light-theme mobile tab bar contrast fixed. See [CI checks](ci-checks.md).
* CI split into parallel jobs (Refs #47): `build` (image shared as artifact), 11 `e2e` runners (desktop and mobile sharded), `scan`, 4 `lighthouse` runners, aggregate `test` gate; new `make start`, `E2E_SHARD`, `LH_JOB_INDEX/LH_JOB_COUNT`; see [CI checks](ci-checks.md).
* Header fold specs no longer fail on iPad under a shared CPU: software rendering takes seconds per frame there (blurred header at 2x, first frames most), so the specs wait for the first frames, scroll instantly and allow 20 s per fold step; not a regression of the strip overlay, the pre-overlay site fails the same at 1 CPU. Injecting `backdrop-filter: none` crashes the renderer, so it is not used.
* Content cleanup (Refs #40, #17): all `TODO(confirm)` markers removed from `src` (owner decisions in [M4](roadmap/m4.md)); Reputation page states the `.cf` files are currently unavailable.
* Visual review findings (#42) fixed and recorded in [M6](roadmap/m6.md): sections no longer use `content-visibility:auto` (blank in full-page captures), flat backgrounds without orbs or gradients, neutral secondary buttons, scrolling tables, even gallery thumbnails.
* Added the project profile `.agents/project.md` (branches, CI, labels, security paths, release rules) and a pointer from `AGENTS.md`; no bundle doc.
* Issue #43: zlib advisory ALPINE-CVE-2026-85091 has no patched base image yet; `make deps` now has an explicit expiring allowlist (`make/deps/accepted.json`, shown as "accepted until"), see [dependency report](deps.md) (Refs #43).
* Split [CI checks](ci-checks.md) out of [build and CI](build-and-ci.md) (parallel e2e, Lighthouse, CI workflow, latest run) to meet the 4000-character doc cap.
* Added `make deps` and the weekly `deps.yml` workflow: a token-free Dependabot alternative (OSV-Scanner + Renovate dry-run + SHA-pinned actions via `git ls-remote`), documented in [dependency report](deps.md) and [build and CI](build-and-ci.md).
* Added `make live-check` (curl-only PASS/FAIL smoke test of live URLs) and its [doc](live-check.md); runbook post-deploy checklist points to it (Refs #25).
* Issue #41: Playwright 1.49.1 -> 1.64.0 (`package.json`, `Makefile`, `scripts/lighthouse-site.sh`); full `npm audit` now 0 vulnerabilities, the accepted dev advisory is gone ([build and CI](build-and-ci.md)).
* Issue #40 safe items: LiteDLP marked discontinued (configure page, features list), SourceForge stats-map link and OpenVZ note on the home page, `public/manifest.json` restored ([M4](roadmap/m4.md)).
* Review fixes: docs sidebar follows the folded header (`html[data-folded]`, no nested `:has()`), chapter strip is an overlay that cannot shift the page, Tab/mobile tab bar tested after folding, Lighthouse repeat keeps 1-run results when the repeat fails, `E2E_CPUS` defaults to min(1.3, CPUs) ([build and CI](build-and-ci.md)).
* Rollback rehearsal on `preview` passed (old site served, new build restored); [runbook](runbook-release-rollback.md) now has the exact old-dist build, checksum and SWA CLI requirements; production rollback and `reset-api-key` test still pending, [DR-001](decisions/dr-001-release.md) stays `draft`.
* Flaky e2e fixed at the cause (low frame rate of software-rendered WebKit): specs emulate reduced motion, scroll checks are instant, the WebKit theme-toggle test gets `test.slow()` ([build and CI](build-and-ci.md)).
* Added [DR-001](decisions/dr-001-release.md), the [threat model](decisions/threat-model.md) and the [release runbook](runbook-release-rollback.md); deploy job now runs only on `main`; [M5](roadmap/m5.md) points to them.
* CI workflow: parallelism sized from `nproc`, per-step result and elapsed time in the step summary, header comment refreshed, PR preview noted as an option ([build and CI](build-and-ci.md)).
* Docs synced with the code: README (targets, forms, noindex), [build and CI](build-and-ci.md) (latest run), [architecture](architecture.md) (redirect, sitemap, reply-to, preview deploy, v1.0.0 comparison), milestone status lines for M2, M3, M6.
* M6 UI verified: header no longer reflows while hiding, strip shows the current section only, secondary menu is one flat list per section, 62ch prose cap restored ([M6](roadmap/m6.md)).
* Lighthouse: `/screenshots` gallery serves 440 px WebP thumbnails that open the full image (page now ~118 KB mobile, ~130 KB desktop, was 270/332 KB); only budget-missing pages are repeated (3 runs); goal stated: whole site in a few minutes on a quiet machine ([build and CI](build-and-ci.md)).
* WebKit blur fixed (build kept only unprefixed `backdrop-filter`); parallel e2e defaults 2 workers and 1.3 CPUs per container, slow specs get longer timeouts ([build and CI](build-and-ci.md)).
* Added [website architecture](architecture.md) with a flow diagram.
* Upgraded to Astro 7.3.8 (Node >=22.12), sitemap 3.7.4, sharp 0.35.5, TypeScript 6; `npm audit --omit=dev` and Trivy clean; dev-only Playwright 1.49.1 advisories accepted (pinned to the container) ([build and CI](build-and-ci.md)).
* Baseline committed on `redesign/astro` (5 commits); worktrees `perf`, `deps`, `content`, `ui` created with separate ports ([build and CI](build-and-ci.md)).
* M6: server-side form declined; the form stays static (see M6).
* Roadmap and tracker synced: M6 added; issues #21-#30 created (#24, #27, #28, #29 closed); progress comments on #6, #9-#14, #16; #11 closed.
* Decision recorded in M2: the Static Web App keeps its Azure DevOps link; deploys come from GitHub Actions.
* Safe Senders and Reputation get a static request form (mailto built in the browser); recipient still to be set.
* Tracking: GitHub milestones M1-M5, labels (`type:`, `area:`, `prio:`, `status:`) and issues #1-#20 created from the roadmap.
* Roadmap rewritten: M1 done; M2 CI/CD, M3 fixes, M4 content and M5 go-live planned from the session's requests.
* Added [build and CI](build-and-ci.md); README rewritten for the Makefile targets, scanners and OIDC deploy; branch renamed `master` to `main`; tag `v1.0.0` marks the React site.
* Redesign started: CRA/MUI replaced by a static Astro site; archived 2023 pages restored; deploy workflow moved to `main`/`dist`. See [M1](roadmap/m1.md).
* Bundle created from the Orbit `okf-init` scaffold: root index, log, constitution (principles, doc rules), roadmap and the M1 plan.
