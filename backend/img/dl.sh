#!/bin/sh
# Download each URL in urls.txt into backend/uploads/<path after wp-content/uploads/>
cd "$(dirname "$0")/.."
xargs -P 8 -I{} sh -c 'u="{}"; rel="${u#*wp-content/uploads/}"; out="uploads/$rel"; [ -s "$out" ] && exit 0; mkdir -p "$(dirname "$out")"; curl -s -f -A "Mozilla/5.0" --retry 3 "$u" -o "$out" || echo "FAIL $u"' < img/urls.txt
echo DONE; find uploads -type f | wc -l; du -sh uploads
