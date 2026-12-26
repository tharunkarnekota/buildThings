# prints the word times of a film in one short list: words.py <dir>
import json, sys
W = json.load(open(sys.argv[1] + '/web/words.json', encoding='utf8'))
for p in range(1, 15): print(p, ' '.join(f"{x['r'].strip('.,!?')}@{x['s']:.1f}" for x in W if x['p'] == p))
