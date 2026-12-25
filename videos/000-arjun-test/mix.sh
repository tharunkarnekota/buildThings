#!/bin/bash
# voice first, effects under it, final -14 LUFS / peak below -1.5 dBTP
D=5.6
ffmpeg -y -v error -i audio/voice.mp3 -i audio/sfx_pedal.mp3 -i audio/sfx_pump.mp3 -i audio/sfx_water.mp3 -filter_complex "
[0]aresample=48000,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,apad,atrim=0:$D,asplit[v][key];
[1]aresample=48000,volume=6dB,apad,atrim=0:$D,volume='if(lt(t,3.2),1,0.45)':eval=frame[a];
[2]aresample=48000,volume=1dB,adelay=1900:all=1,apad,atrim=0:$D,volume='if(lt(t,3.2),1,0.5)':eval=frame[b];
[3]aresample=48000,volume=-3dB,afade=t=in:d=0.12,adelay=3020:all=1,apad,atrim=0:$D[c];
[a][b][c]amix=3:normalize=0,aformat=channel_layouts=stereo[f];[f][key]sidechaincompress=threshold=0.05:ratio=3:attack=15:release=220[fd];
[v]aformat=channel_layouts=stereo[vs];[vs][fd]amix=2:normalize=0,afade=t=out:st=5.35:d=0.25[m]" -map "[m]" -ar 48000 audio/pre.wav
# two passes for exact loudness
J=$(ffmpeg -hide_banner -i audio/pre.wav -af loudnorm=I=-14:TP=-1.8:LRA=7:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p'); g(){ echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -y -v error -i audio/pre.wav -af "volume=$(python -c "print(-14-($(g input_i)))")dB,alimiter=limit=0.66:level=disabled:attack=2:release=60" audio/mix.wav
ffmpeg -y -v error -i render.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart arjun_test.mp4
