#!/bin/bash
# quick look at a film: look.sh <video> <per shot> [from] [to] -> videos/<video>/look_1.jpg ... (16 pictures each)
cd /d/YTvideos3D; PY=/d/NextEmJarguthundi3D/3d-channel/.venv/Scripts/python.exe; V=videos/$1; rm -f $V/stills/*.jpg $V/look_*.jpg
if [[ "$2" == *,* || "$2" == *.* ]]; then Q=blur=0 node tools/render.mjs $V --stills $2; else Q=blur=0 node tools/render.mjs $V --shots $2 ${3:-0} ${4:-999}; fi 2>&1 | grep -v "^GPU" | cut -c1-600
cd $V; i=1; ls stills/*.jpg | xargs -n ${N:-16} | while read -r l; do C=${C:-8} W=${W:-300} $PY ../../tools/sheet.py look_$i.jpg $l; i=$((i+1)); done; ls look_*.jpg | tr '\n' ' '
