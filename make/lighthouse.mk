# Lighthouse CI inside the Playwright image (has Chromium); nothing is installed on the host.
#   make lighthouse      every page of the sitemap, mobile+desktop, sharded over parallel containers (LH_SHARDS x LH_CPUS cpus);
#                        1 run per page, a shard that misses a budget is repeated with 3 runs and judged on the median.
#                        Assumes the site already runs on $(LH_PORT) (like `make e2e`)
#   make lighthouse-quick  three representative pages: a smoke check while developing
#   make lighthouse-ci   runs the site as $(LH_NAME) on $(LH_PORT), audits it, stops it (used by CI)
# Budgets live in lighthouserc.json (mobile) and lighthouserc.desktop.json (desktop).
LH_PORT   ?= 4322
LH_NAME   ?= lh-site
LH_OUT    ?= reports/lighthouse
LH_SHARDS ?= 4
LH_CPUS   ?= 2
LH_TIMEOUT ?= 300
LHCI      ?= @lhci/cli@0.14.0
# empty = every page of the sitemap (scripts/lighthouse-site.sh)
LH_PAGES  ?=
# CI splits the sitemap over jobs: this job audits pages i with i % LH_JOB_COUNT == LH_JOB_INDEX (0-based); 1 job = all
LH_JOB_INDEX ?= 0
LH_JOB_COUNT ?= 1
.PHONY: lighthouse lighthouse-ci lighthouse-quick

lighthouse: ## Lighthouse over every page in the sitemap, mobile+desktop, in parallel shards, fails on a budget miss (site on $(LH_PORT))
	@for i in $$(seq 30); do curl -s -o /dev/null http://localhost:$(LH_PORT)/ && break; sleep 1; done
	@LH_PORT=$(LH_PORT) LH_OUT=$(LH_OUT) LH_SHARDS=$(LH_SHARDS) LH_CPUS=$(LH_CPUS) LH_TIMEOUT=$(LH_TIMEOUT) \
	  PW_VERSION=$(PW_VERSION) LHCI=$(LHCI) LH_PAGES="$(LH_PAGES)" LH_JOB_INDEX=$(LH_JOB_INDEX) LH_JOB_COUNT=$(LH_JOB_COUNT) sh scripts/lighthouse-site.sh

lighthouse-ci: ## run site on $(LH_PORT), run `lighthouse`, stop it (non-zero if a budget is missed)
	@$(MAKE) --no-print-directory run SITE_NAME=$(LH_NAME) SITE_PORT=$(LH_PORT)
	@$(MAKE) --no-print-directory lighthouse; rc=$$?; \
	  $(MAKE) --no-print-directory stop SITE_NAME=$(LH_NAME); exit $$rc

lighthouse-quick: ## three representative pages only (site on $(LH_PORT)); a development smoke check
	@$(MAKE) --no-print-directory lighthouse LH_PAGES="/ /deploy/configure /safe-senders" LH_OUT=reports/lighthouse-quick LH_SHARDS=3
