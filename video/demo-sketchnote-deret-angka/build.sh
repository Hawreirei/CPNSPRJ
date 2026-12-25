#!/bin/sh
# Deret Angka · Sketchnote · 10 s demo, 1080×1920, no voice. One command: sh build.sh
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -f "$HERE/fonts/Kalam-Bold.ttf" ] || {
  G=https://raw.githubusercontent.com/google/fonts/main/ofl; mkdir -p "$HERE/fonts"
  curl -sfL -o "$HERE/fonts/Kalam-Bold.ttf" "$G/kalam/Kalam-Bold.ttf"; curl -sfL -o "$HERE/fonts/OFL-kalam.txt" "$G/kalam/OFL.txt"
  curl -sfL -o "$HERE/fonts/PatrickHand-Regular.ttf" "$G/patrickhand/PatrickHand-Regular.ttf"; curl -sfL -o "$HERE/fonts/OFL-patrickhand.txt" "$G/patrickhand/OFL.txt"; }
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/readcheck.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/deret-angka-sketchnote.mp4" 24 1
node core/render/still.mjs "$HERE" 9.9 --size 1080x1920 --prefix poster_ --out "$HERE/out" && cp "$HERE/out/poster_9.9.jpg" "$HERE/poster.jpg"
echo "built $HERE/deret-angka-sketchnote.mp4"
