#!/bin/bash
# replace the end of a film without rendering it all: splice.sh <video dir> <keyframe number where tail.mp4 starts, at 30 fps>. The first full picture stays as render_v1.mp4.
cd "$1" || exit 1; K=$2; [ -f render_v1.mp4 ] || mv render.mp4 render_v1.mp4
ffmpeg -v error -y -i render_v1.mp4 -frames:v $K -c copy head.mp4 && printf "file 'head.mp4'\nfile 'tail.mp4'\n" > j.txt && ffmpeg -v error -y -f concat -i j.txt -c copy -movflags +faststart render.mp4 && rm head.mp4 j.txt
ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets,duration -of csv=p=0 render.mp4
