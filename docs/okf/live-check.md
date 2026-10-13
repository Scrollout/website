---
type: Reference
title: Live check
description: GET-only curl smoke check of deployed URLs, with a PASS/FAIL table.
tags: [release, curl, verification]
status: draft
generated: { by: claude-code/sonnet-5.5, at: 2026-10-13T16:00:00Z }
---
**TL;DR:** `make live-check URLS="<url> ..."` checks each deployed URL with curl only (no tokens, GET only), prints PASS/FAIL lines and exits non-zero on any FAIL.

- **Run:** `make live-check` (default: `https://scrollout.net https://www.scrolloutf1.com`, the latter checked for its 301 only) or `make live-check URLS=<preview url>`. Uses host `curl`, else the pinned `curlimages/curl` container (`CURL_IMAGE`). Script: `scripts/live-check.sh`; target: `make/live-check.mk`.
- **Pages:** read from `<url>/sitemap-0.xml` plus `/` and `/deploy/bitdefender` (noindex, so not in the sitemap). Same set as `tests/pages.ts`.
- **Per page:** status 200; no `mailto:` or email address (placeholders `@your-domain.*`, `@example.*` ignored).
- **Headers (home):** CSP with `default-src 'self'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS on https; canonical is `https://scrollout.net/`.
- **Routing:** `/deploy` and `/deploy/` give 301 to `/deploy/install`; `/support` and `/no-such-page` give 404 with "Page not found".
- **Other:** `/deploy/bitdefender` has `x-robots-tag: noindex` and is not in the sitemap; a `/_astro/` asset is `immutable`; `robots.txt` names `sitemap-index.xml`; `favicon.ico` is 200; gzip/br responses decode.
- **Second domain:** `scrollout.net` is the default domain; for `scrolloutf1.com` only `/` and `/safe-senders` are fetched and must be 301 with exactly one `Location` equal to `https://scrollout.net/<same path>` (FAIL otherwise). Against the preview URL the canonical stays `https://scrollout.net/`, so that check passes there too.
- **Not covered:** content correctness (see e2e), rendering, performance (see [build and CI](build-and-ci.md)). Used in the [runbook](runbook-release-rollback.md#post-deploy-checklist).
