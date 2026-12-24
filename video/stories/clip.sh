#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
story=$1 cover=$2 parts=${PARTS:-4}
app=$PWD/../../mobile/assets/scenes
frames=$PWD/../.work/$story-clip
rm -rf "$frames"
mkdir -p "$frames" "$app"

pids=()
for part in $(seq 0 $((parts - 1))); do
  node film.mjs "$story" clip "$frames" "$part" "$parts" &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done

seconds=$(python3 -c "print($(ls "$frames" | wc -l) / 30)")
FILM=$frames.json python3 "$story/sound.py" "$frames.wav" "$seconds"
page=0
for frame in $(node describe.mjs "$story" "$frames.json" "$cover"); do
  page=$((page + 1))
  ffmpeg -v error -y -i "$frames/$frame.jpg" -vf scale=720:-2 -q:v 5 "$app/$story-$page.jpg"
done
ffmpeg -v error -y -framerate 30 -i "$frames/%05d.jpg" \
  -vf "scale=720:1280:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709" \
  -c:v libx265 -preset medium -crf "${CRF:-28}" -x265-params "log-level=error:keyint=60" -tag:v hvc1 \
  -movflags +faststart "$app/$story.mp4"
ffmpeg -v error -y -i "$frames.wav" -c:a aac -b:a 64k -ac 1 "$app/$story.m4a"
rm -rf "$frames"
ls -l "$app/$story"*
