#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
work=$PWD/../../.work/fatiha
app=$PWD/../../../mobile/assets/scenes
rm -rf "$work"
mkdir -p "$work"

node land.mjs "$work"
python3 mountains.py "$work/peaks.npz"
OMP_NUM_THREADS=1 python3 paint.py "$work"
ffmpeg -v error -y -i "$work/day.png" -vf scale=720:-2 -q:v 5 "$app/fatiha.jpg"
if [ ! -f "$app/fatiha.m4a" ]; then
  python3 sound.py "$work/sound.wav" 45
  ffmpeg -v error -y -i "$work/sound.wav" -c:a aac -b:a 64k -ac 1 "$app/fatiha.m4a"
fi
node scene.mjs "$work"
rm -rf "$work"
ls -l "$app"/fatiha.* "$app/layers/fatiha.pack"
