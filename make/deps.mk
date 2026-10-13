# Dependency report (a token-free Dependabot alternative): every tool runs in a pinned container, nothing is installed on the host.
# Vulnerabilities: OSV-Scanner on package-lock.json and the Dockerfile base images (fails on production/base-image findings only).
# Outdated: Renovate local dry-run (npm, Dockerfile, image tags in make/*.mk) + SHA-pinned actions via git ls-remote (never fails).
# Reports: reports/deps/{osv.json,osv.md,outdated.md,summary.md}; summary also goes to $GITHUB_STEP_SUMMARY when set.
DEPS_DIR        ?= reports/deps
DEPS_UID        := $(shell id -u):$(shell id -g)
OSV_IMAGE       ?= ghcr.io/google/osv-scanner:v2.2.2
RENOVATE_IMAGE  ?= renovate/renovate:44.155.2
GITIMG          ?= alpine/git:v2.52.0
DEPS_NODE_IMAGE ?= node:22-alpine
DEPS_TIMEOUT    ?= 240

DEPS_RUN = docker run --rm --user $(DEPS_UID) --cap-drop ALL --security-opt no-new-privileges:true \
  --pids-limit 512 --memory 2g -e HOME=/tmp -v "$(CURDIR)":/repo:ro -v "$(CURDIR)/$(DEPS_DIR)":/out -w /repo

.PHONY: deps deps-clean

deps: ## vulnerabilities (OSV-Scanner) + outdated (Renovate dry-run); fails only on prod/base-image vulns
	@rm -rf $(DEPS_DIR); mkdir -p $(DEPS_DIR); chmod 777 $(DEPS_DIR)
	@grep -qxE '/?reports/?' .gitignore 2>/dev/null || echo 'reports/' >> .gitignore
	@timeout $(DEPS_TIMEOUT) $(DEPS_RUN) $(OSV_IMAGE) scan source -L package-lock.json --format json --output /out/osv-npm.json >$(DEPS_DIR)/osv-npm.log 2>&1 || true
	@for img in $$(sed -n 's/^FROM \([^ ]*\).*/\1/p' Dockerfile | sort -u); do \
	  f=$(DEPS_DIR)/osv-image-$$(echo $$img | tr '/:' '__'); \
	  docker pull -q $$img >/dev/null && docker save $$img -o $$f.tar && chmod 644 $$f.tar && \
	  { timeout $(DEPS_TIMEOUT) $(DEPS_RUN) $(OSV_IMAGE) scan image --archive /out/$$(basename $$f).tar --format json --output /out/$$(basename $$f).json >$$f.log 2>&1 || true; }; \
	  rm -f $$f.tar; done
	@timeout $(DEPS_TIMEOUT) $(DEPS_RUN) -e LOG_LEVEL=warn -e RENOVATE_CONFIG_FILE=/repo/make/deps/renovate.json -e RENOVATE_BASE_DIR=/tmp/renovate \
	  -e RENOVATE_REPORT_TYPE=file -e RENOVATE_REPORT_PATH=/out/renovate-report.json $(RENOVATE_IMAGE) renovate --platform=local >$(DEPS_DIR)/renovate.log 2>&1 || true
	@timeout $(DEPS_TIMEOUT) $(DEPS_RUN) -w /tmp --entrypoint sh $(GITIMG) /repo/scripts/deps-actions.sh /repo/.github/workflows /out/actions.tsv || true
	@rc=0; $(DEPS_RUN) $(DEPS_NODE_IMAGE) node scripts/deps-summary.mjs /out || rc=$$?; \
	[ -z "$$GITHUB_STEP_SUMMARY" ] || cat $(DEPS_DIR)/summary.md >> "$$GITHUB_STEP_SUMMARY"; exit $$rc

deps-clean: ## remove dependency reports
	rm -rf $(DEPS_DIR)
