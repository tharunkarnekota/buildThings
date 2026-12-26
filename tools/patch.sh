#!/bin/bash
# Replace a few seconds inside a finished film; the sound is not touched: patch.sh <video dir> <final name> <first frame> <end frame>
# Both frames must be keyframes of the film (ffprobe -skip_frame nokey), because everything outside is copied, not encoded again.
cd "$(dirname "$0")/.." || exit 1; V=$1; M=$V/$2.mp4; A=$3; B=$4; T=$V/patch; mkdir -p $T
N=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $M | tr -d ',\r'); ta=$(awk "BEGIN{printf \"%.6f\", $A/30}"); tb=$(awk "BEGIN{printf \"%.6f\", $B/30}")
[ -f $T/mid.mp4 ] || node tools/render.mjs $V $T/mid.mp4 30 $ta $tb 2>&1 | tail -2
[ -f $T/mid.mp4 ] || { echo "FAILED: no new piece"; exit 1; }
ffmpeg -v error -y -i $M -map 0:v -c copy -frames:v $A $T/a.mp4 && ffmpeg -v error -y -ss $(awk "BEGIN{printf \"%.6f\", $B/30+0.0000005}") -i $M -map 0:v -c copy $T/b.mp4 && printf "file 'a.mp4'\nfile 'mid.mp4'\nfile 'b.mp4'\n" > $T/l.txt && ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -c copy $T/v.mp4
for f in a mid b v; do echo "$f $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $T/$f.mp4)"; done
n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $T/v.mp4 | tr -d ',\r'); [ "$n" = "$N" ] || { echo "FAILED: $n frames, wanted $N; film not changed"; exit 1; }
ffmpeg -v error -y -i $T/v.mp4 -i $M -map 0:v -map 1:a -c copy -movflags +faststart $T/new.mp4 && ffmpeg -v error -i $T/new.mp4 -f null - 2>&1 | head -3 && mv $M $T/old.mp4 && mv $T/new.mp4 $M && echo "patched $M, $N frames, old film kept in $T/old.mp4"
