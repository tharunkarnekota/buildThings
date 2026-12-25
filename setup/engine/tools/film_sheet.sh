#!/bin/sh
# One picture with 24 frames spread over a finished film, to check it by eye. usage: sh tools/film_sheet.sh <videoDir>
F="$1/final/final.mp4"; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
ffmpeg -v error -y -i "$F" -vf "fps=24/$D,scale=216:384,tile=8x3" -frames:v 1 "$1/film_sheet.jpg" && echo "$1/film_sheet.jpg $D s"
