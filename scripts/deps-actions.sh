#!/bin/sh
# Lists GitHub Actions pinned by SHA and the newest release tag, via plain `git ls-remote --tags` (no token).
# usage: deps-actions.sh <workflows-dir> <out.tsv>   columns: action, pinned-sha, pinned-tag, latest-tag, tag-moved, newer-major
W=${1:-.github/workflows}; OUT=${2:-/dev/stdout}
: > "$OUT"
grep -rhoE 'uses: *[A-Za-z0-9._/-]+@[0-9a-f]{40} *# *[A-Za-z0-9._-]+' "$W" | sed -E 's/uses: *//; s/ *# */ /' | sort -u |
while read -r ref tag; do
  repo=${ref%@*}; sha=${ref#*@}; repo=$(echo "$repo" | cut -d/ -f1-2)
  tags=$(git ls-remote --tags "https://github.com/$repo" 2>/dev/null) || tags=
  if [ -z "$tags" ]; then printf '%s\t%s\t%s\t?\t?\t?\n' "$repo" "$sha" "$tag" >> "$OUT"; continue; fi
  # commit of a tag: the peeled (^{}) line when annotated, else the plain line
  commit() { echo "$tags" | awk -v t="refs/tags/$1" '$2==t"^{}"{print $1; f=1} $2==t&&!f{p=$1} END{if(!f)print p}' | head -n1; }
  latest=$(echo "$tags" | awk '{print $2}' | sed 's#refs/tags/##; s#\^{}$##' | grep -E '^v?[0-9]+(\.[0-9]+)*$' | sort -uV | tail -n1)
  moved=no; [ "$(commit "$tag")" = "$sha" ] || moved=yes
  cm=$(echo "$tag" | sed -E 's/^v?([0-9]+).*/\1/'); lm=$(echo "$latest" | sed -E 's/^v?([0-9]+).*/\1/')
  newer=no; [ "${lm:-0}" -gt "${cm:-0}" ] 2>/dev/null && newer=yes
  printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$repo" "$sha" "$tag" "$latest" "$moved" "$newer" >> "$OUT"
done
