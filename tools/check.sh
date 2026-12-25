#!/bin/bash
# check a finished film: check.sh <video dir> <final.mp4> -> streams, decode errors, brightness, black or frozen parts, loudness, chk/sheet.jpg (one frame each 4 s). The film is decoded once for all picture checks.
cd "$1" || exit 1; f="$2"; mkdir -p chk; L=chk/log.txt
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,pix_fmt -of csv=p=0 "$f"
ffmpeg -hide_banner -nostats -y -i "$f" -filter_complex "[0:v]split=3[a][b][c];[a]scale=270:-1,freezedetect=n=-60dB:d=0.7,blackdetect=d=0.1:pix_th=0.05[a1];[b]fps=2,scale=270:-1,signalstats,metadata=print:file=chk/y.txt[b1];[c]fps=1/4,scale=200:-1,tile=9x4[c1];[0:a]ebur128=peak=true[d1]" \
  -map "[a1]" -f null - -map "[b1]" -f null - -map "[d1]" -f null - -map "[c1]" -frames:v 1 -update 1 -q:v 3 chk/sheet.jpg > $L 2>&1; echo "ffmpeg exit $?"
echo "decode errors: $(grep -ciE 'error|corrupt|invalid|missing' $L)"; grep -E "black_start|freeze_start|freeze_duration" $L | head -6
grep YAVG chk/y.txt | awk -F= '{s+=$2;n++; if($2<40)d++} END{print "mean brightness",s/n,"dark",d+0,"of",n}'; grep -E "^ +(I|Peak):" $L | tail -2
