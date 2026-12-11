#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BRAND="${1:-kliq}"
VARIANT="${2:-Debug}" # Debug | Release

cd "$ROOT"
node scripts/set-brand.js "$BRAND"

MODE="${BRAND}${VARIANT}"
echo "Building Android assemble${MODE}..."
(cd android && ./gradlew "assemble${MODE}")
echo "Done: android/app/build/outputs/apk/${BRAND}/${VARIANT,,}/"
