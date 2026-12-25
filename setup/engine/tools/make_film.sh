#!/bin/sh
# Full video in one go: sound mix, 30 fps picture, final.mp4 with checks, thumbnail. usage: sh tools/make_film.sh <videoDir>   (run from 3d-channel)
set -e
export PYTHONIOENCODING=utf-8
PY=.venv/Scripts/python.exe; [ -x "$PY" ] || PY=.venv/bin/python
"$PY" tools/mix.py "$1"
node tools/render.mjs "$1" "$1/render.mp4" 30
"$PY" tools/finish.py "$1" "$1/render.mp4"
node tools/render.mjs "$1" --thumb "$1/final/thumbnail.jpg"
echo "FILM READY $1"
