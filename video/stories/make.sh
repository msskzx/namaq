#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
story=$1 out=$(python3 -c 'import os, sys; print(os.path.abspath(sys.argv[1]))' "${2:-../out/$1.mp4}") parts=${PARTS:-4}
frames=$PWD/../.work/$story logo=$PWD/../out/logo-sea-tall-social-clear.mov
[ -f "$logo" ] || node ../logo/film.mjs tall clear --social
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
end=$(python3 -c "print($seconds - 2)")
ffmpeg -v error -y -framerate 30 -i "$frames/%05d.jpg" -i "$frames.wav" -itsoffset "$end" -i "$logo" -filter_complex "
  [0:v]scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv444p[film];
  [film][2:v]overlay=eof_action=pass:format=yuv444,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709[v];
  [1:a]aresample=48000,afade=t=out:st=$end:d=0.4[sound];
  [2:a]asetpts=PTS-STARTPTS,aresample=48000,adelay=$(python3 -c "print(round($end * 1000))"):all=1[waves];
  [sound][waves]amix=inputs=2:normalize=0:duration=first[a]" \
  -map "[v]" -map "[a]" -t "$seconds" \
  -c:v libx264 -preset veryfast -profile:v high -crf "${CRF:-25}" -maxrate 10M -bufsize 20M \
  -c:a aac -b:a 192k -movflags +faststart "$out"
rm -rf "$frames"
echo "$out"
