#!/bin/bash
# Render a film in parts, so that a freeze costs only one part: render_parts.sh <video dir> <seconds> <parts> [first part start in s]
# Finished parts are kept (parts/pNN.mp4) and skipped on the next run. A part that stops moving for 5 minutes is stopped and tried again (3 times).
cd "$(dirname "$0")/.."; V=$1; END=$2; N=$3; A=${4:-0}; mkdir -p $V/parts
F0=$(awk "BEGIN{printf \"%d\", $A*30+0.5}"); F1=$(awk "BEGIN{printf \"%d\", $END*30+0.5}")
for ((i=0;i<N;i++)); do
  a=$((F0+(F1-F0)*i/N)); b=$((F0+(F1-F0)*(i+1)/N)); O=$V/parts/p$(printf %05d $a).mp4; [ -f $O ] && { echo "have $O"; continue; }
  ta=$(awk "BEGIN{printf \"%.6f\", $a/30}"); tb=$(awk "BEGIN{printf \"%.6f\", $b/30}")
  for try in 1 2 3; do
    node tools/render.mjs $V $O 30 $ta $tb > $V/parts/log.txt 2>&1 & P=$!; last=0; still=0
    while kill -0 $P 2>/dev/null; do sleep 5; s=$(stat -c %s $V/parts/log.txt); if [ "$s" = "$last" ]; then still=$((still+5)); else still=0; last=$s; fi; [ $still -ge 300 ] && { echo "part $i froze, try $try"; kill $P; sleep 5; }; done
    [ -f $O ] && { echo "part $((i+1))/$N done $(date +%H:%M)"; break; }; tail -2 $V/parts/log.txt | cut -c1-300
  done
  [ -f $O ] || { echo "FAILED part $i"; exit 1; }
done
(cd $V/parts && ls p*.mp4 | sed "s/.*/file '&'/" > list.txt && ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy ../render.mp4) && echo "video done $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $V/render.mp4) frames of $F1"
