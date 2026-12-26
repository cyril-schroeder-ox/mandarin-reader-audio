#!/bin/sh
# Rebuild the subset fonts and icons in assets/ (needs: pip install fonttools brotli, and the reader checked out next to this repository).
set -e
cd "$(dirname "$0")"
A=../../../mandarin-reader/src/assets/fonts
cat js/*.js data/dict.json | python3 -c "import sys;print(''.join(sorted({c for c in sys.stdin.read() if ord(c)>0x2000 and ord(c)<0x1f000}|set('，。！？：“”·–×−…—♥'))))" > /tmp/city-chars.txt
pyftsubset $A/sans.woff2 --text-file=/tmp/city-chars.txt --unicodes=U+0020-007E --flavor=woff2 --output-file=assets/city.woff2
pyftsubset $A/xing.woff2 --text=面馆福街 --flavor=woff2 --output-file=assets/brush.woff2
node icons.mjs
