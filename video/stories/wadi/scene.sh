#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
work=$PWD/../../.work/wadi
app=$PWD/../../../mobile/assets/scenes
rm -rf "$work"
mkdir -p "$work"

OMP_NUM_THREADS=1 python3 paint.py "$work"
ffmpeg -v error -y -i "$work/cover.png" -q:v 5 "$app/wadi.jpg"
if [ ! -f "$app/wadi.m4a" ]; then
  python3 sound.py "$work/sound.wav"
  ffmpeg -v error -y -i "$work/sound.wav" -c:a aac -b:a 64k -ac 1 "$app/wadi.m4a"
fi
node scene.mjs "$work"
rm -rf "$work"
ls -l "$app"/wadi.* "$app/layers/wadi.pack"
