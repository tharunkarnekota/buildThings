"""Save web pages as plain text for a film's sources. usage: getpage.py <video dir>/sources name=url name=url ..."""
import html, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]
def one(a):
    n, u = a.split('=', 1); f = os.path.join(tempfile.mkdtemp(), 'p')
    subprocess.run(['curl', '-sL', '-m', '40', '-A', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130', '-o', f, u]); b = open(f, 'rb').read() if os.path.exists(f) else b''
    if b[:4] == b'%PDF': t = subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True).stdout.decode('utf-8', 'replace')
    else: t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'(?is)<(script|style|noscript|svg|nav|footer)\b.*?</\1>', ' ', re.sub(r'(?i)</(p|div|li|h\d|tr)>|<br[^>]*>', '\n', b.decode('utf-8', 'replace')))))
    t = '\n'.join(x for x in (re.sub(r'[ \t\xa0]+', ' ', l).strip() for l in t.split('\n')) if x)
    open(f'{D}/{n}.txt', 'w', encoding='utf-8').write(f'SOURCE {u}\n{t}\n'); return f'{n} {len(t)}'
with ThreadPoolExecutor(6) as p: print(' | '.join(p.map(one, sys.argv[2:])))
