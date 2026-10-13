SITE_IMAGE ?= scrollout-site
SITE_NAME  ?= scrollout-site
SITE_PORT  ?= 4321

PW_VERSION ?= 1.64.0

.PHONY: start harden-check help install dev build check docker-build run stop logs test e2e shots clean

help: ## list targets
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  %-13s %s\n", $$1, $$2}'

install: ## npm ci
	npm ci

dev: ## dev server on localhost:$(SITE_PORT)
	npm run dev

build: ## type-check and build into dist/
	npm run build

docker-build: ## build the container image
	docker build -t $(SITE_IMAGE) .

run: docker-build start ## build and run in a container, http://localhost:$(SITE_PORT)

start: stop ## run the already built image (CI loads it from an artifact), http://localhost:$(SITE_PORT)
	docker run -d --name $(SITE_NAME) -p 127.0.0.1:$(SITE_PORT):8080 \
	  --read-only --tmpfs /tmp:rw,noexec,nosuid,size=16m \
	  --cap-drop ALL --security-opt no-new-privileges:true \
	  --pids-limit 64 --memory 128m --cpus 0.5 $(SITE_IMAGE)
	@echo "http://localhost:$(SITE_PORT)"

stop: ## stop and remove the container
	-@docker rm -f $(SITE_NAME) >/dev/null 2>&1

logs: ## follow container logs
	docker logs -f $(SITE_NAME)

test: ## probe the running container's pages
	@for i in $$(seq 30); do curl -s -o /dev/null http://localhost:$(SITE_PORT)/ && break; sleep 1; done; \
	fail=0; for p in / /download /deploy/install /deploy/configure /deploy/update /deploy/tips-tricks /deploy/bitdefender /safe-senders /reputation /pyzor /credits /license /screenshots /sitemap-index.xml /safe-senders/ /deploy/install/; do \
	  c=$$(curl -s -o /dev/null -w '%{http_code}' http://localhost:$(SITE_PORT)$$p); echo "$$c $$p"; [ "$$c" = 200 ] || fail=1; done; \
	  c=$$(curl -s -o /dev/null -w '%{http_code}' http://localhost:$(SITE_PORT)/nope); echo "$$c /nope (expect 404)"; [ "$$c" = 404 ] || fail=1; \
	  exit $$fail

harden-check: ## assert the running container is rootless and locked down
	@set -e; c=$(SITE_NAME); \
	  u=$$(docker exec $$c id -u); [ "$$u" != 0 ] && echo "ok  runs as uid $$u (not root)"; \
	  [ "$$(docker inspect -f '{{.HostConfig.ReadonlyRootfs}}' $$c)" = true ] && echo "ok  read-only root filesystem"; \
	  [ "$$(docker inspect -f '{{.HostConfig.CapDrop}}' $$c)" = "[ALL]" ] && echo "ok  all capabilities dropped"; \
	  docker inspect -f '{{.HostConfig.SecurityOpt}}' $$c | grep -q no-new-privileges && echo "ok  no-new-privileges"; \
	  [ "$$(docker inspect -f '{{.HostConfig.Privileged}}' $$c)" = false ] && echo "ok  not privileged"; \
	  ! docker exec $$c sh -c 'touch /usr/share/nginx/html/x 2>/dev/null' && echo "ok  web root not writable"; \
	  h=$$(curl -sI http://localhost:$(SITE_PORT)/); for k in content-security-policy x-content-type-options x-frame-options; do echo "$$h" | grep -qi "^$$k" && echo "ok  header $$k"; done; \
	  echo "$$h" | grep -qi '^server: nginx/' && { echo "FAIL server version leaked"; exit 1; } || echo "ok  server version hidden"

e2e: ## headless Chromium tests + screenshots against the running container (needs `make install run`)
	@for i in $$(seq 30); do curl -s -o /dev/null http://localhost:$(SITE_PORT)/ && break; sleep 1; done
	docker run --rm --network host --ipc=host --ulimit core=0 --user $$(id -u):$$(id -g) -e HOME=/tmp \
	  -v $(CURDIR):/work -w /work -e BASE_URL=http://localhost:$(SITE_PORT) \
	  mcr.microsoft.com/playwright:v$(PW_VERSION)-noble npx playwright test

shots: e2e ## alias; screenshots land in screenshots/{desktop,mobile}/{dark,light}/

clean: stop ## remove build output
	rm -rf dist .astro test-results screenshots

# feature fragments (each owned by one concern): scan.mk, lighthouse.mk
-include make/*.mk
