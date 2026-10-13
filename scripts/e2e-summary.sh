#!/bin/sh
# Markdown table of per-scope Playwright JSON reports. Usage: e2e-summary.sh <dir>
d=${1:-reports/e2e}
echo "### Playwright scopes"
echo
echo "| Scope | Passed | Failed | Skipped | Seconds |"
echo "|---|---|---|---|---|"
for f in "$d"/*.json; do
  [ -e "$f" ] || continue
  jq -r --arg n "$(basename "$f" .json)" '"| \($n) | \(.stats.expected) | \(.stats.unexpected + .stats.flaky) | \(.stats.skipped) | \((.stats.duration/1000)|floor) |"' "$f" 2>/dev/null || echo "| $(basename "$f" .json) | report unreadable | | | |"
done
echo
jq -r '.. | objects | select(.status? == "unexpected" or .status? == "failed") | "- FAIL \(.projectName? // "") \(.title? // "")"' "$d"/*.json 2>/dev/null | sort -u | head -30
