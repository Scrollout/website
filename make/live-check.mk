# Live smoke check of deployed URLs (GET only, curl only, no tokens). Host curl if present, else a pinned curl container.
LIVE_URLS  ?= https://scrollout.net https://www.scrolloutf1.com
URLS       ?= $(LIVE_URLS)
CURL_IMAGE ?= curlimages/curl:8.11.1

.PHONY: live-check
live-check: ## PASS/FAIL smoke check of live URLs: make live-check URLS="https://scrollout.net ..."
	@if command -v curl >/dev/null 2>&1; then sh scripts/live-check.sh $(URLS); \
	else docker run --rm --cap-drop ALL --security-opt no-new-privileges:true -v "$(CURDIR)/scripts":/s:ro --entrypoint sh $(CURL_IMAGE) /s/live-check.sh $(URLS); fi
