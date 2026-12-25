import json, os
C = []; a = lambda n, t, db=0, ln=0, fi=0, fo=.1: C.append([n, t, db, ln, fi, fo])
a('day', 0, -9, 31.7, .2, .4); a('day', 40.9, -9, 53, .4, .5); a('day', 99.6, -9, 20.8, .4, .3)
a('pedal', 0, -4, 7.1, .02, .1); a('squeak', .3, -8, 5, .1, .4)
a('rope_snap', 7.05, 3); a('fall', 7.8, 4); a('sad', 8.9, -6)
a('clank', 11.8, 1); a('pedal', 12.9, -3, 3.2, .1, .3); a('pedal', 16.1, -7, 4.6, .2, .3)
a('whoosh', 20.6, -8); a('clank', 22.0, -2); a('bolt', 23.3, -2); a('pump', 24.3, -2, 4.2, .1, .3); a('pedal', 24.3, -6, 4.2, .1, .3); a('squeak', 28.5, -3, 3.1, .1, .3)
a('low_hit', 31.75, 2); a('under', 31.8, -4, 9.1, .3, .5); a('pop', 34.2, -4); a('low_hit', 37.2, -1); a('pop', 39.4, -3)
a('pop', 41.6, -5); a('under', 46.3, -6, 7.1, .2, .3); a('piston', 46.4, 0, 8.6, .2, .3)
a('burst', 55.1, 5); a('pour', 57.4, -1, 1.2, .5, .5); a('strain', 58.0, 2, 2.6); a('pop', 60.4, -4); a('clank', 65.1, -1); a('pedal', 65.6, -5, 3.6, .2, .3); a('pour', 65.6, -8, 3.6, .3, .3)
for i in range(4): a('clank', 69.5 + i * 1.1, -8, .5); 
a('strain', 69.5, -3, 3); a('clank', 75.3, 2); a('wheel', 76.2, -2, 4.4, .3, .4); a('pedal', 76.2, -9, 4.4, .3, .3)
a('pedal', 80.5, -5, .75, .05, .03); a('jam', 81.15, 5); a('cover', 84.75, 2)
a('pour', 86.1, -9, 5.4, .3, .5); a('tank', 86.1, -2, 5.6, .3, .4); a('ding', 87.9, -7); a('grow', 91.8, 0)
a('under', 93.9, -3, 5.7, .3, .4); a('low_hit', 93.9, 0); a('whoosh', 95.0, -8); a('pump', 101.3, -3, 3.6, .4, .4); a('pour', 101.3, -7, 3.6, .4, .4); a('whoosh', 101.1, -5); a('ding', 101.6, -8)
a('whoosh', 104.7, -8); a('pop', 105.6, -5); a('pedal', 111.7, -5, 3.7, .3, .4); a('pour', 111.7, -5, 3.7, .2, .5); a('grow', 113.6, -3)
W = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'words.json'), encoding='utf-8')); at = lambda r: [w['s'] for w in W if w['r'].lower().startswith(r)][-1]
a('pop', at('like'), -4); a('pop', at('share'), -4); a('ding', at('subscribe'), -6)
json.dump({'cues': C}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cues.json'), 'w')); print(len(C), 'cues')
