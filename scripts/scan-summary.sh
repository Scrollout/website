#!/bin/sh
# usage: scan-summary.sh record <tool> <rc> <count> <what> [detail-file]
#        scan-summary.sh table
D=${SCAN_DIR:-reports/scan}
mkdir -p "$D"
case "$1" in
record)
  tool=$2; rc=$3; n=$4; what=$5; detail=$6
  [ "$rc" = 0 ] && res=PASS || res=FAIL
  printf '%s|%s|%s|%s\n' "$tool" "$res" "$n" "$what" > "$D/$tool.status"
  echo "$res  $tool: $n $what"
  out=${GITHUB_STEP_SUMMARY:-$D/summary.md}
  {
    echo "### $tool: $res ($n $what)"
    if [ -n "$detail" ] && [ -s "$detail" ]; then echo; echo '```'; head -n 40 "$detail"; echo '```'; fi
    echo
  } >> "$out"
  ;;
table)
  printf '%-12s %-6s %-8s %s\n' TOOL RESULT FINDINGS DETAIL
  for f in "$D"/*.status; do
    [ -f "$f" ] || continue
    IFS='|' read -r t r n w < "$f"
    printf '%-12s %-6s %-8s %s\n' "$t" "$r" "$n" "$w"
  done
  ;;
*) echo "usage: $0 record|table" >&2; exit 2 ;;
esac
