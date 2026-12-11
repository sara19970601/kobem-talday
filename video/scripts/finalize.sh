#!/usr/bin/env bash
# Makes the rendered MP4 play everywhere (phones, Instagram, QuickTime, browsers):
#  - video: H.264 yuv420p (limited range), +faststart
#  - audio: AAC-LC 48 kHz stereo, two-pass loudness normalisation to -14 LUFS (Instagram/Reels), -1 dBTP
set -euo pipefail
IN=${1:-out/render.mp4}
OUT=${2:-out/korkem-talday-promo.mp4}
stats=$(ffmpeg -hide_banner -nostats -i "$IN" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$stats" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -hide_banner -y -v error -i "$IN" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -level 4.1 -color_range tv -movflags +faststart \
  -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -t 30 "$OUT"
echo "→ $OUT"
