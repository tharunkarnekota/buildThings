# Locked sound (approved 2026-12-25)

Use in every video.

| What | Setting |
|---|---|
| Music | Slow harp + soft piano, no drums (pot fridge tune) |
| Tune settings | key 48, seed 3, style harp, about 74 beats a minute |
| Music level | **20 dB below the voice** |
| Voice | Maddy, always clearly on top |
| Final loudness | -14 LUFS, peak below -1.5 dB |
| Not allowed | Outdoor or insect background loops, fast tunes |

From video 005 on, the end has two parts: (1) one easy question about the topic that makes people comment, ending "కామెంట్ చేయండి"; (2) the fixed closing line: ఇలా నెక్స్ట్ ఏం జరుగుతుందో తెలుసుకోవాలి అనుకుంటే, లైక్, షేర్, సబ్‌స్క్రైబ్ చేయండి! (videos 002 to 004 keep the older line)

Commands (run from `D:\YTvideos3D`, with `D:\NextEmJarguthundi3D\3d-channel\.venv\Scripts\python.exe`):

```
python tools/music.py videos/<name> 48 3 harp
python tools/mix.py videos/<name> videos/<name>/<final>.mp4
```

20 dB is already the default in `tools/mix.py`. Pot fridge (004) stays at 16.5 dB.
