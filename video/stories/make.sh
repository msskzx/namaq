#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
story=$1 out=$(realpath -m "${2:-../out/$1.mp4}") parts=${PARTS:-4}
frames=$PWD/../.work/$story
(cd ../.. && npx vitest run --project unit video/stories/text.test.ts)
rm -rf "$frames"
mkdir -p "$frames" "$(dirname "$out")"

pids=()
for part in $(seq 0 $((parts - 1))); do
  node film.mjs "$story" frames "$frames" "$part" "$parts" &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done

seconds=$(python3 -c "print($(ls "$frames" | wc -l) / 30)")
FILM=$frames.json python3 "$story/sound.py" "$frames.wav" "$seconds"
ffmpeg -v error -y -framerate 30 -i "$frames/%05d.jpg" -i "$frames.wav" \
  -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709" \
  -c:v libx264 -preset veryfast -profile:v high -crf "${CRF:-25}" -maxrate 10M -bufsize 20M \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$out"
rm -rf "$frames"
echo "$out"
