#!/bin/sh
# Bhinneka Tunggal Ika · Pola Jawaban TWK · Sketchnote · 1920×1080, no voice. One command: sh build.sh
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
mkdir -p "$HERE/out"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1920x1080
node core/render/readcheck.mjs "$HERE" --size 1920x1080 --step 0.1 > "$HERE/out/readcheck.txt" || true
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --size 1920x1080 --fps 24 --workers ${WORKERS:-4} --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/twk-bhinneka-tunggal-ika.mp4" 24 1
# app version: same 1920×1080, lighter encode (±12 MB instead of ±49 MB), faststart for streaming
ffmpeg -v error -y -i "$HERE/twk-bhinneka-tunggal-ika.mp4" -c:v libx264 -preset slow -crf 30 -tune animation -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$HERE/twk-bhinneka-tunggal-ika-app.mp4"
node core/render/still.mjs "$HERE" 107.5 --size 1920x1080 --prefix poster_ --out "$HERE/out" && cp "$HERE/out/poster_107.5.jpg" "$HERE/poster.jpg"
echo "built $HERE/twk-bhinneka-tunggal-ika.mp4"
