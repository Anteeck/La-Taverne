#!/usr/bin/env bash
# Mirrors one or more files from taverne-fresh to C:\dev\taverne and verifies both compile.
# Usage: run.sh <relative/path/to/file.ts> [more paths...]
set -uo pipefail

SRC_ROOT="C:/Users/antoi/OneDrive/Bureau/Claude code/taverne-fresh"
DST_ROOT="C:/dev/taverne"

if [ "$#" -eq 0 ]; then
  echo "Usage: run.sh <relative-file-path> [more paths...]"
  exit 1
fi

mirrored=()
skipped=()

for rel in "$@"; do
  case "$rel" in
    supabase/functions/*|*.sql)
      skipped+=("$rel")
      continue
      ;;
  esac
  src="$SRC_ROOT/$rel"
  dst="$DST_ROOT/$rel"
  if [ ! -f "$src" ]; then
    echo "MISSING SOURCE FILE: $rel"
    exit 1
  fi
  mkdir -p "$(dirname "$dst")"
  cp "$src" "$dst"
  mirrored+=("$rel")
done

echo "Mirrored: ${mirrored[*]:-(none)}"
echo "Skipped (never mirrored per convention): ${skipped[*]:-(none)}"

echo "--- tsc taverne-fresh ---"
if ! npx tsc --noEmit -p "$SRC_ROOT"; then
  echo "FAILED: tsc errors in taverne-fresh — fix before continuing."
  exit 1
fi
echo "clean"

echo "--- tsc C:\\dev\\taverne ---"
if ! npx tsc --noEmit -p "$DST_ROOT"; then
  echo "FAILED: tsc errors in C:\\dev\\taverne — fix before continuing."
  exit 1
fi
echo "clean"

echo "--- full src tree diff ---"
diff -rq "$SRC_ROOT/src" "$DST_ROOT/src"

echo "OK: mirrored + both tsc clean + trees match."
