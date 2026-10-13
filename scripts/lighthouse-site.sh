#!/bin/sh
# Lighthouse over the whole site, fast: every page of the sitemap, split into shards that run in parallel
# containers (each pinned to LH_CPUS cpus). One run per page; only the pages that missed a budget are repeated once
# with 3 runs and judged on the median, so noise does not fail the build but real regressions do.
# Env: LH_PORT LH_OUT LH_SHARDS LH_CPUS LH_TIMEOUT PW_VERSION LHCI LH_PAGES (optional, overrides the sitemap) LH_JOB_INDEX LH_JOB_COUNT (CI: audit every LH_JOB_COUNT-th page)
set -u
: "${LH_PORT:=4322}" "${LH_OUT:=reports/lighthouse}" "${LH_SHARDS:=4}" "${LH_CPUS:=2}" "${LH_TIMEOUT:=300}"
: "${PW_VERSION:=1.64.0}" "${LHCI:=@lhci/cli@0.14.0}"
base="http://localhost:$LH_PORT"
img="mcr.microsoft.com/playwright:v$PW_VERSION-noble"

pages=${LH_PAGES:-$(curl -fsS "$base/sitemap-0.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//; s#^https\?://[^/]*##; s#^$#/#; s#\(.\)/$#\1#')}
pages=$(echo "$pages" | awk -v i="${LH_JOB_INDEX:-0}" -v n="${LH_JOB_COUNT:-1}" '(NR - 1) % n == i')
[ -n "$pages" ] || { echo "no pages found (sitemap or LH_PAGES)"; exit 2; }
echo "lighthouse: $(echo "$pages" | wc -w) pages, $LH_SHARDS shards x $LH_CPUS cpus"

rm -rf "$LH_OUT"; mkdir -p "$LH_OUT/.npm"; printf '*\n' > "$LH_OUT/.gitignore"

# shard <preset> <config> <index> <runs> <urls...>: collect and assert in a private cwd; prints nothing, returns assert status
shard() {
  preset=$1 cfg=$2 idx=$3 runs=$4; shift 4
  dir="$LH_OUT/.work/$preset-$idx-r$runs"; mkdir -p "$dir"
  urls=""; for p in "$@"; do urls="$urls --collect.url=$base$p"; done
  timeout "$LH_TIMEOUT" docker run --rm --cpus="$LH_CPUS" --network host --ipc=host --user "$(id -u):$(id -g)" \
    -e HOME=/tmp -e "npm_config_cache=/work/$LH_OUT/.npm" -e CI=true -v "$PWD:/work" -w "/work/$dir" "$img" sh -c "
      export CHROME_PATH=\$(ls /ms-playwright/chromium-*/chrome-linux*/chrome | head -1)
      npx --yes $LHCI collect --config=/work/$cfg --collect.numberOfRuns=$runs $urls >collect.log 2>&1 || exit 2
      npx --yes $LHCI assert --config=/work/$cfg >assert.log 2>&1" 
}

run_preset() {
  preset=$1 cfg=$2; rc=0
  i=0; for s in $(seq "$LH_SHARDS"); do eval "set_$s=''"; done
  for p in $pages; do i=$((i % LH_SHARDS + 1)); eval "set_$i=\"\$set_$i $p\""; done
  for s in $(seq "$LH_SHARDS"); do
    eval "list=\$set_$s"; [ -n "$list" ] || continue
    ( dir1="$LH_OUT/.work/$preset-$s-r1"
      if shard "$preset" "$cfg" "$s" 1 $list; then echo 0 > "$LH_OUT/.work/$preset-$s.rc"; exit 0; fi
      # pages named in the failed assertions; if none can be read (collect error, timeout) repeat the whole shard
      bad=$(sed 's/\x1b\[[0-9;]*m//g' "$dir1/assert.log" 2>/dev/null | awk -v b="$base" '
        /result\(s\) for / { u=$0; sub(/.*result\(s\) for /, "", u); sub(/ :.*/, "", u); sub("^" b, "", u) }
        /✘/ && u != "" { print u; u="" }' | sort -u)
      # a failure log naming fewer pages than it has failing-page headers means the parser missed some: repeat the whole shard
      nbad=$(echo "$bad" | grep -c .)
      nfail=$(sed 's/\x1b\[[0-9;]*m//g' "$dir1/assert.log" 2>/dev/null | grep -c 'result(s) for ')
      { [ -n "$bad" ] && [ "$nbad" -ge "$nfail" ]; } || bad=$list
      echo "shard $preset/$s missed a budget on 1 run, confirming with 3 runs:" $bad
      shard "$preset" "$cfg" "$s" 3 $bad; echo $? > "$LH_OUT/.work/$preset-$s.rc"
      # the 3-run results replace the 1-run ones for the repeated pages, but only if the repeat produced results
      if ls "$LH_OUT/.work/$preset-$s-r3"/.lighthouseci/lhr-*.json >/dev/null 2>&1; then
        for p in $bad; do
          for j in $(grep -l "\"requestedUrl\": \"$base$p\"," "$dir1"/.lighthouseci/lhr-*.json 2>/dev/null); do rm -f "$j" "${j%.json}.html"; done
        done
      else
        msg="$preset shard $s: the 3-run repeat produced no results, the 1-run results are kept for:$(printf ' %s' $bad)"
        echo "$msg"; echo "$msg" >> "$LH_OUT/notes.txt"
      fi ) &
  done
  wait
  for s in $(seq "$LH_SHARDS"); do
    [ -f "$LH_OUT/.work/$preset-$s.rc" ] && [ "$(cat "$LH_OUT/.work/$preset-$s.rc")" = 0 ] || { [ -n "$(eval echo \$set_$s)" ] && rc=1; }
  done
  mkdir -p "$LH_OUT/$preset"
  # copy the 1-run results (minus the repeated pages) and the 3-run results of the repeated pages
  for s in $(seq "$LH_SHARDS"); do
    for r in 1 3; do
      dd="$LH_OUT/.work/$preset-$s-r$r"
      [ -d "$dd/.lighthouseci" ] && cp "$dd"/.lighthouseci/lhr-*.* "$LH_OUT/$preset/" 2>/dev/null
    done
    f="$LH_OUT/.work/$preset-$s-r3/assert.log"; [ -s "$f" ] || f="$LH_OUT/.work/$preset-$s-r1/assert.log"
    [ -s "$f" ] && grep -q "failure" "$f" && { echo "--- $preset shard $s ($(basename "$(dirname "$f")"))"; grep -E "failure|expected|found" "$f" | head -20; }
  done
  return $rc
}

m=0; d=0
run_preset mobile lighthouserc.json || m=1
run_preset desktop lighthouserc.desktop.json || d=1
node scripts/lighthouse-summary.mjs "$LH_OUT" || true
echo "reports: $LH_OUT/{mobile,desktop}/*.html, summary: ${GITHUB_STEP_SUMMARY:-$LH_OUT/summary.md}"
[ "$m$d" = 00 ] || { echo "Lighthouse budgets missed (mobile=$m desktop=$d)"; exit 1; }
