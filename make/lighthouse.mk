# Lighthouse CI inside the Playwright image (has Chromium); nothing is installed on the host.
#   make lighthouse      assumes the site already runs on $(LH_PORT) (like `make e2e`)
#   make lighthouse-quick  same pages, 1 run each: a smoke check while developing
#   make lighthouse-ci   runs the site as $(LH_NAME) on $(LH_PORT), audits it, stops it (used by CI)
# Budgets live in lighthouserc.json (mobile) and lighthouserc.desktop.json (desktop).
LH_PORT   ?= 4322
LH_NAME   ?= lh-site
LH_OUT    ?= reports/lighthouse
LH_RUNS   ?= 3
LH_RUNS_DESKTOP ?= 1
LH_TIMEOUT ?= 900
LHCI      ?= @lhci/cli@0.14.0
# one page per template: home, heaviest doc page, page with the request form and its script
LH_PAGES  ?= / /deploy/configure /safe-senders
LH_URLS    = $(foreach p,$(LH_PAGES),--collect.url=http://localhost:$(LH_PORT)$(p))
LH_DOCKER  = timeout $(LH_TIMEOUT) docker run --rm --network host --ipc=host --user $$(id -u):$$(id -g) -e HOME=/tmp \
  -e npm_config_cache=/work/$(LH_OUT)/.npm -e CI=true -v $(CURDIR):/work -w /work \
  mcr.microsoft.com/playwright:v$(PW_VERSION)-noble
# runs one preset: collect (3 runs/page) -> assert (budgets) -> keep JSON+HTML under $(LH_OUT)/<preset>
# lhci assert exits non-zero on a missed budget; the result is kept so the other preset and the summary still run
LH_RUN     = export CHROME_PATH=$$(ls /ms-playwright/chromium-*/chrome-linux/chrome | head -1); \
  rm -rf .lighthouseci $(LH_OUT)/$(1); \
  npx --yes $(LHCI) collect --config=$(2) --collect.numberOfRuns=$(3) $(LH_URLS) || exit 2; \
  rc=0; npx --yes $(LHCI) assert --config=$(2) || rc=1; \
  mv .lighthouseci $(LH_OUT)/$(1); exit $$rc

.PHONY: lighthouse lighthouse-ci lighthouse-quick

lighthouse: ## Lighthouse: 3 pages (one per template), mobile median of 3 + desktop 1 run, fail on budget miss, about 4 min (site on $(LH_PORT))
	@for i in $$(seq 30); do curl -s -o /dev/null http://localhost:$(LH_PORT)/ && break; sleep 1; done
	@mkdir -p $(LH_OUT) && printf '*\n' > $(LH_OUT)/.gitignore && rm -f $(LH_OUT)/summary.md
	@m=0; d=0; \
	$(LH_DOCKER) sh -c '$(call LH_RUN,mobile,lighthouserc.json,$(LH_RUNS))' || m=$$?; \
	$(LH_DOCKER) sh -c '$(call LH_RUN,desktop,lighthouserc.desktop.json,$(LH_RUNS_DESKTOP))' || d=$$?; \
	node scripts/lighthouse-summary.mjs $(LH_OUT) || true; \
	echo "reports: $(LH_OUT)/{mobile,desktop}/*.html, summary: $${GITHUB_STEP_SUMMARY:-$(LH_OUT)/summary.md}"; \
	[ $$m = 0 ] && [ $$d = 0 ] || { echo "Lighthouse budgets missed (mobile=$$m desktop=$$d)"; exit 1; }

lighthouse-ci: ## run site on $(LH_PORT), run `lighthouse`, stop it (non-zero if a budget is missed)
	@$(MAKE) --no-print-directory run SITE_NAME=$(LH_NAME) SITE_PORT=$(LH_PORT)
	@$(MAKE) --no-print-directory lighthouse; rc=$$?; \
	  $(MAKE) --no-print-directory stop SITE_NAME=$(LH_NAME); exit $$rc

lighthouse-quick: ## same pages, 1 run each, mobile+desktop (site on $(LH_PORT)); a development smoke check
	@$(MAKE) --no-print-directory lighthouse LH_RUNS=1 LH_OUT=reports/lighthouse-quick
