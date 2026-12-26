cd /d/YTvideos3D; d=videos/$1; PY=/d/NextEmJarguthundi3D/3d-channel/.venv/Scripts/python.exe; export PYTHONUTF8=1
$PY -B tools/pauses.py $d || exit 1 # a pause inside speech, see mistakesAndFixes.md
$PY -B tools/mix.py $d $d/$2.mp4 2>&1 | tail -4
(node tools/render.mjs $d --thumb $d/thumb.jpg && node tools/cover.mjs $d "$3") 2>&1 | tail -1
bash tools/check.sh $d $2.mp4 2>&1 | tail -8; python tools/make_docs.py $d
