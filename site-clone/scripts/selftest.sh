#!/bin/bash
# bash selftest.sh — checks the toolchain: headless Chrome screenshots, eval, harvest stripping and the pixel diff.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
T="$(mktemp -d)"
trap 'rm -rf "$T"' EXIT
[ -d "$D/node_modules/playwright-core" ] || { echo "run: (cd $D && npm install)"; exit 1; }

printf '<html><body style="margin:0"><div style="width:200px;height:100px;background:#00395d"></div></body></html>' > "$T/a.html"
printf '<html><body style="margin:0"><div style="width:200px;height:100px;background:#00395d"></div><p>x</p></body></html>' > "$T/b.html"

node "$D/shot.mjs" "file://$T/a.html" "$T/a.png" 400 300 0
node "$D/shot.mjs" "file://$T/a.html" "$T/a2.png" 400 300 0
node "$D/shot.mjs" "file://$T/b.html" "$T/b.png" 400 300 0
[ "$(node "$D/eval.mjs" "file://$T/a.html" 'document.querySelector("div").offsetWidth' | head -1)" = "200" ]

diff_py() { uv run --no-project --with pillow python -I "$D/diff.py" "$@"; }
[ "$(diff_py "$T/a.png" "$T/a2.png" "$T/d1.png" | grep -c '^rows')" = "0" ]
[ "$(diff_py "$T/a.png" "$T/b.png" "$T/d2.png" | grep -c '^rows')" -ge 1 ]

printf '<html><body><!-- c --><script>x()</script><div class="a">hi</div></body></html>' > "$T/p.html"
python3 -I "$D/body.py" "$T/p.html" | grep -q '<script/><div class="a">hi</div>'

echo "selftest ok"
