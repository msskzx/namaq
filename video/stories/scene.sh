#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
story=$1 cover=$2
app=$PWD/../../mobile/assets/scenes
work=$PWD/../.work/$story-scene
rm -rf "$work"
mkdir -p "$work" "$app"

node film.mjs "$story" scene "$work"
node describe.mjs "$story" "$work.json" "$cover"
for still in "$work"/*.jpg; do
  ffmpeg -v error -y -i "$still" -vf scale=720:-2 -q:v 5 "$app/$story-$(basename "$still")"
done
for sheet in "$work"/*.webp; do cp "$sheet" "$app/$story-$(basename "$sheet")"; done
if [ ! -f "$app/$story.m4a" ]; then
  seconds=$(python3 -c "import json; print(json.load(open('$work.json'))['stops'][-1]['stop'])")
  FILM=$work.json python3 "$story/sound.py" "$work.wav" "$seconds"
  ffmpeg -v error -y -i "$work.wav" -c:a aac -b:a 64k -ac 1 "$app/$story.m4a"
fi
rm -rf "$work"
ls -l "$app/$story"*
