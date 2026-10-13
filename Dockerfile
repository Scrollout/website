# Local test of the static site, hardened:
#   make run   (adds: read-only rootfs, all capabilities dropped, no-new-privileges, pids/memory limits)
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# unprivileged nginx: runs as uid 101, listens on 8080, no root at any point at runtime
FROM nginxinc/nginx-unprivileged:1.30-alpine
# zlib 1.3.2-r0 in the base tag (ALPINE-CVE-2026-85091); the fix 1.3.2-r1 is in the Alpine repos. Drop once the tag ships it.
USER root
RUN apk upgrade --no-cache zlib
COPY --chown=101:101 nginx.conf /etc/nginx/nginx.conf
COPY --chown=101:101 --from=build /app/dist /usr/share/nginx/html
USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
