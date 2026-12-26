"""Save the finished frames of a render.part.mp4 whose render was stopped before the end.
usage: python tools/rescue.py <broken.mp4> <good short mp4 made with the same settings> <out.mp4>"""
import sys, struct, subprocess, os
bad, good, out = sys.argv[1:4]
head = subprocess.run(['ffmpeg', '-v', 'error', '-i', good, '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', '-frames:v', '1', '-f', 'h264', '-'], capture_output=True).stdout
ps = b''; parts = head.split(b'\0\0\1')
for p in parts:
    p = p.rstrip(b'\0') if p else p
    if p and p[0] & 31 in (7, 8): ps += b'\0\0\0\1' + p
d = open(bad, 'rb').read(); i = d.find(b'mdat') + 4
if struct.unpack('>I', d[i-8:i-4])[0] == 1: i += 8
n = pics = 0
with open(out + '.h264', 'wb') as f:
    f.write(ps)
    while i + 4 < len(d):
        L = struct.unpack('>I', d[i:i+4])[0]
        if L == 0 or i + 4 + L > len(d): break
        t = d[i+4] & 31
        if t not in (1, 5, 6, 7, 8, 9): break
        f.write(b'\0\0\0\1' + d[i+4:i+4+L]); i += 4 + L; n += 1; pics += t in (1, 5)
print(n, 'units', pics, 'pictures,', len(d) - i, 'bytes left')
r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-r', '30', '-i', out + '.h264', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-r', '30', '-movflags', '+faststart', out], capture_output=True, text=True)
print(r.stderr[-600:]); os.remove(out + '.h264')
