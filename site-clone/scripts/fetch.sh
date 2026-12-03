#!/bin/bash
# fetch.sh <url> <out> — polite, cached GET of an OG page or AJAX fragment.
# Skips the request when <out> already exists, so re-runs cost nothing. Keep totals to a few hundred.
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'
mkdir -p "$(dirname "$2")"
[ -s "$2" ] || { curl -sL -A "$UA" "$1" -o "$2"; sleep 0.3; }
