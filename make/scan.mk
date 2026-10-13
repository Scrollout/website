# Security scanning: every scanner runs in a pinned container, nothing is installed on the host.
# Reports: reports/scan/<tool>.json (+ <tool>.status), summary: $GITHUB_STEP_SUMMARY or reports/scan/summary.md
SITE_IMAGE      ?= scrollout-site
SCAN_DIR        ?= reports/scan
SCAN_UID        := $(shell id -u):$(shell id -g)

NODE_IMAGE      ?= node:22-alpine
GITLEAKS_IMAGE  ?= zricethezav/gitleaks:v8.21.2
HADOLINT_IMAGE  ?= hadolint/hadolint:v2.12.0-alpine
TRIVY_IMAGE     ?= aquasec/trivy:0.58.1
ACTIONLINT_IMAGE?= rhysd/actionlint:1.7.4
ZIZMOR_IMAGE    ?= ghcr.io/zizmorcore/zizmor:1.5.2
TRIVY_CACHE     ?= scan-trivy-cache
SCAN_TIMEOUT    ?= 180
SCAN_SUMMARY    := sh scripts/scan-summary.sh

# every scanner container: no network unless named, all caps dropped, repo read-only, only reports/scan writable
SCAN_RUN = docker run --rm --user $(SCAN_UID) --cap-drop ALL --security-opt no-new-privileges:true \
  --pids-limit 512 --memory 2g -e HOME=/tmp \
  -v "$(CURDIR)":/repo:ro -v "$(CURDIR)/$(SCAN_DIR)":/out

.PHONY: scan scan-deps scan-secrets scan-docker scan-image scan-workflows scan-summary scan-clean scan-prep

scan-prep:
	@mkdir -p $(SCAN_DIR); chmod 777 $(SCAN_DIR) 2>/dev/null || true
	@grep -qxE '/?reports/?' .gitignore 2>/dev/null || echo 'reports/' >> .gitignore

scan: scan-prep ## run every security scanner; keep going, fail if any failed
	@rm -f $(SCAN_DIR)/*.status $(SCAN_DIR)/summary.md; fail=0; \
	for t in scan-deps scan-secrets scan-docker scan-image scan-workflows; do $(MAKE) --no-print-directory $$t || fail=1; done; \
	$(MAKE) --no-print-directory scan-summary || true; \
	[ $$fail = 0 ] && echo "scan: ALL PASSED" || { echo "scan: FAILED"; exit 1; }

scan-summary: ## print the combined scanner table
	@$(SCAN_SUMMARY) table

scan-clean: ## remove scan reports
	rm -rf $(SCAN_DIR)

scan-deps: scan-prep ## npm audit (prod deps, fail on high/critical)
	@rc=0; timeout $(SCAN_TIMEOUT) docker run --rm --user $(SCAN_UID) --cap-drop ALL --security-opt no-new-privileges:true \
	  -e HOME=/tmp -v "$(CURDIR)":/repo:ro -v "$(CURDIR)/$(SCAN_DIR)":/out -w /repo $(NODE_IMAGE) \
	  sh -c 'npm audit --omit=dev --audit-level=high --json --cache /tmp/npm > /out/npm-audit.json; rc=$$?; npm audit --omit=dev --audit-level=high --cache /tmp/npm >/out/npm-audit.txt 2>&1; exit $$rc' || rc=$$?; \
	n=$$(jq '[.vulnerabilities[]? | select(.severity=="high" or .severity=="critical")] | length' $(SCAN_DIR)/npm-audit.json 2>/dev/null || echo '?'); \
	[ -s $(SCAN_DIR)/npm-audit.json ] || rc=2; \
	$(SCAN_SUMMARY) record npm-audit $$rc "$$n" "high+critical in prod deps" $(SCAN_DIR)/npm-audit.txt; exit $$rc

scan-secrets: scan-prep ## gitleaks over git history and working tree
	@printf '%s\n' '[extend]' 'useDefault = true' '[allowlist]' \
	  "paths = ['''(^|/)node_modules/''', '''(^|/)dist/''', '''(^|/)\.astro/''', '''(^|/)reports/''', '''(^|/)test-results/''', '''(^|/)core\.[0-9]+$$''']" > $(SCAN_DIR)/gitleaks.toml
	@rc=0; E="-e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo"; \
	timeout $(SCAN_TIMEOUT) $(SCAN_RUN) $$E $(GITLEAKS_IMAGE) git /repo -c /out/gitleaks.toml --redact -f json -r /out/gitleaks-history.json --exit-code 1 --no-banner || rc=$$?; \
	timeout $(SCAN_TIMEOUT) $(SCAN_RUN) $$E $(GITLEAKS_IMAGE) dir /repo -c /out/gitleaks.toml --redact -f json -r /out/gitleaks-tree.json --exit-code 1 --no-banner || rc=$$?; \
	[ -s $(SCAN_DIR)/gitleaks-history.json ] && [ -s $(SCAN_DIR)/gitleaks-tree.json ] || rc=2; \
	n=$$(jq -s '[.[][]] | length' $(SCAN_DIR)/gitleaks-history.json $(SCAN_DIR)/gitleaks-tree.json 2>/dev/null || echo '?'); \
	$(SCAN_SUMMARY) record gitleaks $$rc "$$n" "leaks (history + working tree)" ""; exit $$rc

scan-docker: scan-prep ## hadolint on the Dockerfile
	@rc=0; timeout $(SCAN_TIMEOUT) $(SCAN_RUN) -w /repo $(HADOLINT_IMAGE) hadolint --format json Dockerfile > $(SCAN_DIR)/hadolint.json || rc=$$?; \
	[ -s $(SCAN_DIR)/hadolint.json ] || rc=2; \
	docker run --rm -v "$(CURDIR)":/repo:ro -w /repo $(HADOLINT_IMAGE) hadolint Dockerfile > $(SCAN_DIR)/hadolint.txt 2>&1 || true; \
	n=$$(jq 'length' $(SCAN_DIR)/hadolint.json 2>/dev/null || echo '?'); \
	$(SCAN_SUMMARY) record hadolint $$rc "$$n" "Dockerfile findings" $(SCAN_DIR)/hadolint.txt; exit $$rc

scan-image: scan-prep ## trivy: local image (HIGH/CRITICAL with fix) + repo fs (vuln/misconfig/secret)
	@docker image inspect $(SITE_IMAGE) >/dev/null 2>&1 || $(MAKE) --no-print-directory docker-build
	@docker volume create $(TRIVY_CACHE) >/dev/null; \
	docker save $(SITE_IMAGE) -o $(SCAN_DIR)/image.tar && chmod 644 $(SCAN_DIR)/image.tar; \
	T="docker run --rm --user $(SCAN_UID) --cap-drop ALL --security-opt no-new-privileges:true -e HOME=/tmp -e TRIVY_CACHE_DIR=/cache -v $(TRIVY_CACHE):/cache -v $(CURDIR)/$(SCAN_DIR):/out"; \
	chmod 777 $(SCAN_DIR); docker run --rm -u 0 -v $(TRIVY_CACHE):/cache --entrypoint chown $(TRIVY_IMAGE) $(SCAN_UID) /cache; \
	rc=0; timeout $(SCAN_TIMEOUT) $$T $(TRIVY_IMAGE) image --input /out/image.tar --severity HIGH,CRITICAL --ignore-unfixed \
	  --scanners vuln,secret --exit-code 1 --format json -o /out/trivy-image.json --quiet || rc=$$?; \
	timeout $(SCAN_TIMEOUT) $$T -v "$(CURDIR)":/repo:ro $(TRIVY_IMAGE) fs /repo --scanners vuln,misconfig,secret \
	  --severity HIGH,CRITICAL --skip-dirs /repo/node_modules,/repo/dist,/repo/.astro,/repo/reports,/repo/test-results,/repo/.git \
	  --exit-code 1 --format json -o /out/trivy-fs.json --quiet || rc=$$?; \
	rm -f $(SCAN_DIR)/image.tar; \
	[ -s $(SCAN_DIR)/trivy-image.json ] && [ -s $(SCAN_DIR)/trivy-fs.json ] || rc=2; \
	n=$$(jq -s '[.[].Results[]? | ((.Vulnerabilities // []) + (.Misconfigurations // []) + (.Secrets // []))[]] | length' $(SCAN_DIR)/trivy-image.json $(SCAN_DIR)/trivy-fs.json 2>/dev/null || echo '?'); \
	$(SCAN_SUMMARY) record trivy $$rc "$$n" "HIGH/CRITICAL (image fixable + fs)" ""; exit $$rc

scan-workflows: scan-prep ## actionlint + zizmor on .github/workflows
	@rc=0; zrc=0; timeout $(SCAN_TIMEOUT) $(SCAN_RUN) -w /repo $(ACTIONLINT_IMAGE) -format '{{json .}}' > $(SCAN_DIR)/actionlint.json || rc=$$?; \
	[ $$rc -le 1 ] || true; \
	timeout $(SCAN_TIMEOUT) $(SCAN_RUN) $(ZIZMOR_IMAGE) --persona auditor --format json --no-progress --offline /repo/.github/workflows > $(SCAN_DIR)/zizmor.json 2>$(SCAN_DIR)/zizmor.err || zrc=$$?; \
	[ -s $(SCAN_DIR)/zizmor.json ] || zrc=2; \
	docker run --rm -v "$(CURDIR)":/repo:ro -w /repo $(ACTIONLINT_IMAGE) > $(SCAN_DIR)/actionlint.txt 2>&1 || true; \
	docker run --rm -v "$(CURDIR)":/repo:ro $(ZIZMOR_IMAGE) --persona auditor --no-progress --offline /repo/.github/workflows > $(SCAN_DIR)/zizmor.txt 2>&1 || true; \
	a=$$(jq 'length' $(SCAN_DIR)/actionlint.json 2>/dev/null || echo '?'); z=$$(jq 'length' $(SCAN_DIR)/zizmor.json 2>/dev/null || echo '?'); \
	$(SCAN_SUMMARY) record actionlint $$rc "$$a" "workflow lint findings" $(SCAN_DIR)/actionlint.txt; \
	$(SCAN_SUMMARY) record zizmor $$zrc "$$z" "workflow security findings" $(SCAN_DIR)/zizmor.txt; \
	[ $$rc = 0 ] && [ $$zrc = 0 ] || exit 1
