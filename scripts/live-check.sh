#!/bin/sh
# Live smoke check: GET-only, curl only, no tokens. Usage: live-check.sh URL...
# Prints a PASS/FAIL table per URL; exits 1 if any FAIL. Pages come from <url>/sitemap-0.xml plus /deploy/bitdefender.
CANON=${CANON:-https://scrollout.net/}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
FAILS=0
CURL="curl -sS --max-time 30"

ok()  { printf 'PASS  %s\n' "$1"; }
bad() { printf 'FAIL  %s\n' "$1"; FAILS=$((FAILS+1)); }
chk() { if [ "$1" = 0 ]; then ok "$2"; else bad "$2"; fi; }
# fetch PATH -> $T/h (headers), $T/b (body), $T/c (status)
fetch() { $CURL -o "$T/b" -D "$T/h" -w '%{http_code}' "$@" > "$T/c" 2>/dev/null || echo 000 > "$T/c"; }
hdr() { tr -d '\r' < "$T/h" | grep -i "^$1:" | tail -1 | cut -d: -f2- | sed 's/^ *//'; }
has() { hdr "$1" | grep -qi -- "$2"; }

for U in "$@"; do
  U=${U%/}
  echo "== $U"
  # scrollout.net is the default domain; the www.scrolloutf1.com alias must 301 to the same path there (exactly one Location), nothing else is checked on it
  case $U in *scrolloutf1.com*)
    for P in / /safe-senders; do
      fetch "$U$P"; S=$(cat "$T/c"); L=$(hdr location); N=$(tr -d '\r' < "$T/h" | grep -ci '^location:')
      [ "$S" = 301 ] && [ "$N" = 1 ] && [ "$L" = "${CANON%/}$P" ]
      chk $? "$P -> 301 ${CANON%/}$P (got $S, $N Location: ${L:-none})"
    done
    continue;;
  esac
  fetch "$U/sitemap-0.xml"
  SM=$(cat "$T/b")
  PAGES=$(printf '%s' "$SM" | grep -o '<loc>[^<]*</loc>' | sed 's/<loc>//;s/<\/loc>//;s#^https\{0,1\}://[^/]*##' | sort -u)
  [ "$(cat "$T/c")" = 200 ] && [ -n "$PAGES" ] && ok "sitemap-0.xml lists $(echo "$PAGES" | wc -l) pages" || bad "sitemap-0.xml (status $(cat "$T/c"))"
  MAIL=0
  ALL=$(printf '/\n/deploy/bitdefender\n%s\n' "$PAGES" | sort -u)

  for P in $ALL; do
    fetch "$U$P"; S=$(cat "$T/c")
    [ "$S" = 200 ] && ok "200 $P" || bad "$P status $S, want 200"
    # placeholders such as postmaster@your-domain.com are documentation, not contact addresses
    if grep -v '@your-domain\.\|@example\.' "$T/b" | grep -q 'mailto:\|[A-Za-z0-9._-]@[A-Za-z0-9-]*\.[a-z]'; then bad "no email address in $P"; MAIL=1; fi
  done
  [ "$MAIL" = 0 ] && ok "no mailto: or email address in any page"
  fetch "$U/"
  has content-type text/html; chk $? "home is HTML"
  grep -q "<link rel=\"canonical\" href=\"$CANON\"" "$T/b" || grep -q "rel=\"canonical\"[^>]*href=\"$CANON\"" "$T/b"; chk $? "canonical is $CANON"
  has content-security-policy "default-src 'self'"; chk $? "CSP default-src 'self'"
  has x-content-type-options nosniff; chk $? "X-Content-Type-Options nosniff"
  has x-frame-options .; chk $? "X-Frame-Options"
  has referrer-policy .; chk $? "Referrer-Policy"
  has permissions-policy .; chk $? "Permissions-Policy"
  case $U in https://*) has strict-transport-security max-age; chk $? "Strict-Transport-Security";; esac
  HOME_BODY=$(cat "$T/b")

  for P in /deploy /deploy/; do
    fetch "$U$P"; S=$(cat "$T/c"); L=$(hdr location)
    [ "$S" = 301 ] && case $L in */deploy/install) true;; *) false;; esac
    chk $? "$P -> 301 /deploy/install (got $S ${L:-none})"
  done
  for P in /support /no-such-page; do
    fetch "$U$P"; S=$(cat "$T/c")
    [ "$S" = 404 ] && grep -q 'Page not found' "$T/b"; chk $? "$P -> 404 with 'Page not found' (got $S)"
  done

  fetch "$U/deploy/bitdefender"
  has x-robots-tag noindex; chk $? "/deploy/bitdefender x-robots-tag noindex"
  printf '%s' "$PAGES" | grep -q 'bitdefender' && bad "bitdefender absent from sitemap" || ok "bitdefender absent from sitemap"

  ASSET=$(printf '%s' "$HOME_BODY" | grep -o '/_astro/[^"'"'"' )]*\.\(css\|js\)' | head -1)
  if [ -n "$ASSET" ]; then
    fetch "$U$ASSET"; [ "$(cat "$T/c")" = 200 ]; has cache-control immutable; chk $? "$ASSET immutable"
  else bad "hashed /_astro asset referenced from home"; fi

  fetch "$U/robots.txt"; grep -qi 'sitemap:.*sitemap-index.xml' "$T/b"; chk $? "robots.txt points at sitemap-index.xml"
  fetch "$U/sitemap-index.xml"; [ "$(cat "$T/c")" = 200 ]; chk $? "sitemap-index.xml 200"
  fetch "$U/favicon.ico"; [ "$(cat "$T/c")" = 200 ]; chk $? "favicon.ico 200"

  $CURL -o /dev/null -D "$T/h" -H 'Accept-Encoding: gzip, br' "$U/" 2>/dev/null; has content-encoding 'gzip\|br'
  chk $? "compressed response (content-encoding: $(hdr content-encoding))"
  $CURL --compressed -o "$T/b" -w '%{http_code}' "$U/" > "$T/c" 2>/dev/null; [ "$(cat "$T/c")" = 200 ] && grep -q '<html' "$T/b"; chk $? "compressed body decodes"
done
echo "== $FAILS FAIL"
[ "$FAILS" = 0 ]
