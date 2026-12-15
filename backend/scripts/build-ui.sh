#!/bin/sh
set -eu
backend=$(CDPATH='' cd "$(dirname "$0")/.." && pwd)
cd "$backend/.."
npm ci --no-audit --no-fund
npm run lint
VITE_API_URL=/api npm run build -- --base=/build/
mkdir -p "$backend/public/build"
cp -R dist/. "$backend/public/build/"
