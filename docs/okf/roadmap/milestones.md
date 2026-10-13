---
type: Roadmap
title: "Milestones"
description: The project's milestones in order, each with its status and a link to its plan.
tags: [roadmap, milestones]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T12:00:00Z }
---
**TL;DR:** Six milestones, each done when its exit tests pass; its plan is `m<n>.md` in this folder.

Each heading is `## M<n> <Title> - <status>` (`planned`, `in progress`, `done YYYY-MM-DD`). Tracking: each milestone is a GitHub milestone with the same name; each task is an issue with `type:*`, `area:*`, `prio:*` and `status:*` labels. Update the issue and this bundle in the same change, and close the issue when the exit test passes. Releases: `v1.0.0` marks the old React site; the redesign is planned as `v2.0.0` at M5 (naming open, #30).

## M1 Astro redesign - done 2026-10-13
Static Astro site, archived pages restored, neutral Mica/acrylic theme, support page and email removed: [M1](m1.md). Issues #1-#4 (closed).

## M2 Container, tests and CI/CD - in progress
Status: scan 7/7 pass; e2e-parallel fails in header/tab bar tests, reading width (laptop, wide) and WebKit (backdrop-filter, load timeouts); Lighthouse passes except the `/screenshots` size budget; first preview deploy done (#19).
Hardened rootless container, Makefile, parallel Playwright scopes, scanners, Lighthouse, OIDC deploy: [M2](m2.md). Issues #5-#9, #25-#28 (#27, #28 closed).

## M3 Security and quality fixes - in progress
Status: astro, sharp, nginx base and pinned actions done; BitDefender left out of the sitemap, `/deploy` redirects; open: reading width on 5 pages, contrast, old `master` credential.
Fix what the scanners and design tests find (astro/sharp, pinned actions, contrast, layout): [M3](m3.md). Issues #10-#15 (#11 closed).

## M4 Content refresh - planned
Replace the `TODO(confirm)` facts and decide the contact path for Safe Senders and Reputation: [M4](m4.md). Issues #16-#17.

## M5 Go live - planned
Commit, push, first deploy to scrollout.net, tag `v2.0.0`: [M5](m5.md). Issues #18-#20, #29-#30 (#29 closed).

## M6 Navigation, forms and polish - in progress
Status: tab bar, header and forms built; reply-to field removed; header/tab bar tests still fail; menu simplification planned.
Bottom tab bar, scrolling header with chapter strip, request forms with hints and bot protection: [M6](m6.md). Issues #21-#24 (#24 closed).
