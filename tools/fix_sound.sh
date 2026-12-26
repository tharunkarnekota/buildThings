#!/bin/bash
# Repair the pauses of a finished film; the picture is copied, not rendered: fix_sound.sh <dir name> <final name> [music level for mix.py]
cd "$(dirname "$0")/.." || exit 1; d=videos/$1; F=$d/$2.mp4; PY=/d/NextEmJarguthundi3D/3d-channel/.venv/Scripts/python.exe; export PYTHONUTF8=1
[ -s $F ] || { echo "no $F"; exit 1; }; H(){ ffmpeg -v error -i "$1" -map 0:v -c copy -f md5 -; }
[ -e $d/audio/voice_before_pause_fix.wav ] && { echo "$1 already repaired"; exit 1; }
$PY -B tools/fix_pauses.py $d $d/audio/voice.new.wav || exit 1
mv $d/audio/voice.wav $d/audio/voice_before_pause_fix.wav && mv $d/audio/voice.new.wav $d/audio/voice.wav
N=$1; back(){ echo "FAILED $N, old film kept"; mv $d/audio/voice_before_pause_fix.wav $d/audio/voice.wav; exit 1; }
[ -s "$d/$2.new.mp4" ] && [ "$4" = reuse ] || { set -o pipefail; ffmpeg -v error -y -i $F -map 0:v -c copy $d/render.mp4 && $PY -B tools/mix.py $d $d/$2.new.mp4 $3 | tail -4; } || back
# The four checks do not depend on each other, so they run at the same time
T=$(mktemp -d); H $F > $T/a & H $d/$2.new.mp4 > $T/b & ffmpeg -v error -i $d/$2.new.mp4 -map 0:a -f null - > $T/c 2>&1 & $PY -B tools/same_mix.py $F $d/$2.new.mp4 $d > $T/d 2>&1; r=$?; wait; cat $T/d
[ $r = 0 ] && [ -s $T/a ] && cmp $T/a $T/b && [ ! -s $T/c ] || back
mv $d/$2.new.mp4 $F && rm -f $d/render.mp4 $d/audio/mix.wav $d/audio/pre.wav && echo "OK $1: picture identical, sound repaired"
