# Parallel scoped Playwright: one container per scope, all against the one running site.
# Needs `make install run`. Reports: reports/e2e/<scope>.json, summary in $GITHUB_STEP_SUMMARY.
E2E_SCOPES ?= desktop mobile firefox webkit iphone pixel ipad laptop wide
E2E_WORKERS ?= 2
# 9 scopes x 1.3 CPUs fit 12 cores; default is min(1.3, CPUs) so a 1-CPU host works; override E2E_CPUS to tune
E2E_CPUS ?= $(shell n=$$(nproc 2>/dev/null || echo 1); awk -v n=$$n 'BEGIN{print (n<1.3?n:1.3)}')
# CI splits a scope over runners: E2E_SHARD=1/2 passes --shard=1/2 to Playwright (empty = the whole scope)
E2E_SHARD ?=
E2E_SUMMARY ?= $(or $(GITHUB_STEP_SUMMARY),reports/e2e/summary.md)

.PHONY: e2e-parallel e2e-scope-%

e2e-parallel: ## run each Playwright scope (browsers, devices, design balance) in its own container, in parallel
	@rm -rf reports/e2e && mkdir -p reports/e2e screenshots
	@for i in $$(seq 30); do curl -s -o /dev/null http://localhost:$(SITE_PORT)/ && break; sleep 1; done
	@rc=0; $(MAKE) -k -j $(words $(E2E_SCOPES)) $(addprefix e2e-scope-,$(E2E_SCOPES)) || rc=$$?; \
	  sh scripts/e2e-summary.sh reports/e2e >> "$(E2E_SUMMARY)"; sh scripts/e2e-summary.sh reports/e2e; exit $$rc

e2e-scope-%:
	@docker run --rm --network host --ipc=host --ulimit core=0 --cpus $(E2E_CPUS) --user $$(id -u):$$(id -g) -e HOME=/tmp \
	  --cap-drop ALL --security-opt no-new-privileges \
	  -v $(CURDIR):/work -w /work -e BASE_URL=http://localhost:$(SITE_PORT) \
	  -e PLAYWRIGHT_JSON_OUTPUT_NAME=reports/e2e/$*.json \
	  mcr.microsoft.com/playwright:v$(PW_VERSION)-noble \
	  npx playwright test --project=$* --workers=$(E2E_WORKERS) $(if $(E2E_SHARD),--shard=$(E2E_SHARD)) --reporter=json --output=test-results/$* >/dev/null; \
	  rc=$$?; echo "scope $*: exit $$rc"; exit $$rc
