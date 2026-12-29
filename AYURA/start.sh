#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
port="${PORT:-4173}"
printf 'AYURA preview at http://127.0.0.1:%s/\n' "$port"
exec python3 -m http.server "$port" --bind 127.0.0.1 --directory dist
