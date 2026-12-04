#!/bin/sh
set -eu
{
  cat src/page-head
  printf '<script id="one-door-core">\n'
  cat src/core.js
  printf '</script>\n<script id="one-door-council">\n'
  cat src/council.js
  printf '</script>\n<script async id="p5-cdn" src="https://cdn.jsdelivr.net/npm/p5@1.11.3/lib/p5.min.js"></script>\n<script>\n'
  cat src/art.js
  printf '\n'
  cat src/spectator.js
  printf '</script>\n</body>\n</html>\n'
} > index.html.tmp
mv index.html.tmp index.html
