# python3 -I body.py <page.html> [start-marker] [end-marker] [max-chars]
# Prints an OG page's markup between two markers (default: <body ... </body>) with
# scripts collapsed to <script/>, comments dropped and whitespace squeezed: the DOM to copy.
import re, sys

path, start, end = sys.argv[1], (sys.argv[2:3] or ["<body"])[0], (sys.argv[3:4] or ["</body>"])[0]
lim = int(sys.argv[4]) if len(sys.argv) > 4 else 10**9
raw = open(path, "rb").read()
try:
    h = raw.decode("utf-8")
except UnicodeDecodeError:
    h = raw.decode("latin-1")
i = h.find(start)
j = h.find(end, max(i, 0))
b = h[i if i >= 0 else 0 : j if j >= 0 else len(h)]
b = re.sub(r"<script\b[^>]*>.*?</script>", "<script/>", b, flags=re.S)
b = re.sub(r"<!--.*?-->", "", b, flags=re.S)
b = re.sub(r"[ \t]+", " ", b)
b = re.sub(r"\n\s*\n+", "\n", b)
print(b[:lim])
