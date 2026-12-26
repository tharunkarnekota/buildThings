#!/bin/bash
# Rebuild the sound of a finished film with the fixed closing-line join; the picture is copied, not rendered: fix_join.sh <dir name> <final name>
cd "$(dirname "$0")/.." || exit 1; d=videos/$1; F=$d/$2.mp4; PY=/d/NextEmJarguthundi3D/3d-channel/.venv/Scripts/python.exe; export PYTHONUTF8=1
[ -s $F ] || { echo "no $F"; exit 1; }; H(){ ffmpeg -v error -i "$1" -map 0:v -c copy -f md5 -; }
K=$d/audio/before_join_fix; mkdir -p $K; cp -n $d/audio/voice.wav $d/web/words.json $d/web/beats.json $K/
$PY -B tools/apply_cta.py $d cta-george || exit 1
cmp $d/web/beats.json $K/beats.json || { echo "FAILED: times moved"; cp $K/voice.wav $d/audio/; cp $K/beats.json $K/words.json $d/web/; exit 1; }
cmp -s $d/web/words.json $K/words.json || { echo "words.json had edits, keeping the edited one"; cp $K/words.json $d/web/; }
ffmpeg -v error -y -i $F -map 0:v -c copy $d/render.mp4 && $PY -B tools/mix.py $d $d/$2.new.mp4 | tail -4
[ "$(H $F)" = "$(H $d/$2.new.mp4)" ] && [ -z "$(ffmpeg -v error -i $d/$2.new.mp4 -map 0:a -f null - 2>&1)" ] && mv $d/$2.new.mp4 $F && rm -rf $d/render.mp4 $d/audio/mix.wav && echo "OK $1: picture identical, sound rebuilt" || { echo "FAILED $1, old film kept"; exit 1; }
