import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools"))
from cuekit import *; K = Cues(__file__); a, w, P = K.a, K.w, K.P
pop = lambda t, d=-5: a("pop", t, d)
def rep(n, t, L, s, d=-6, ln=.4):
    i = 0
    while i*s < L: a(n, t+i*s, d, ln, .01, .1); i += 1

wind = lambda t, L, d=-8: a('wind', t, d, L, .3, .6)
drips = lambda t, n, s=.3, d=-6: [a('drip', t+s*i, d) for i in range(n)]
wind(.1, 4.6, -9); pop(.2); a('low_hit', w(1,'ledu'), -6); pop(w(1,'pogamanchu')); a('ding', w(1,'neellu'), -4); drips(w(1,'neellu')+.2, 3, .35); a('water_pour', w(1,'adi')+.1, -6, 2.0, .2, .5); pop(w(1,'okka'))
wind(P(2), 4.0, -7); pop(w(2,'edaari')); a('low_hit', w(2,'padadu'), -5); pop(w(2,'vaana')); a('motor_hum', w(2,'tanker'), -10, 1.8, .2, .6); a('squeak', w(2,'tanker')+.85, -11, .4, .02, .15); a('sad', w(2,'kharchu')-.3, -5); pop(w(2,'chaala')-.1)
wind(P(3), 4.0, -7); a('water', w(3,'samudram'), -10, 1.8, .3, .6); pop(w(3,'pogamanchu')); a('whoosh', w(3,'pogamanchu',1), -8); pop(w(3,'chinna')-.2); drips(w(3,'chinna'), 4, .25, -7); a('whoosh', w(3,'gaalilone')+.1, -6); pop(w(3,'gaalilone')+.3)
a('pot_tap', w(4,'bucket')+.2, -5); pop(w(4,'bucket')); a('birds', w(4,'podduna'), -10); a('low_hit', w(4,'khaali'), -3); a('sad', w(4,'khaali')+.1, -6); pop(w(4,'khaali')-.1); a('whoosh', w(4,'endukante')+.5, -7); pop(w(4,'kinda')-.1); a('whoosh', w(4,'pakkaki'), -7); pop(w(4,'gaalitho'))
pop(w(5,'gudda')-.2); a('scrape', w(5,'gudda'), -10, .6, .05, .2); drips(w(5,'gudda',1), 3); a('ding', w(5,'thadisindi'), -5); pop(w(5,'thadisindi')-.2); a('whoosh', w(5,'gaali')+.1, -5); pop(w(5,'pakkaki')); a('storm_wind', w(5,'gaali',1)-.1, -6, 2.6, .2, .6); a('cloth_rip', w(5,'chirigipoyindi')-.05, -1, .9, .01, .2); a('low_hit', w(5,'chirigipoyindi')+.1, -4); pop(w(5,'chirigipoyindi'))
pop(w(6,'paatha')); a('grow', w(6,'neeti')-.2, -6); a('ding', w(6,'chukkalu'), -3); pop(w(6,'neeti')); pop(w(6,'valaki')+.4); a('whoosh', w(6,'gaali')+.1, -5); pop(w(6,'gaali')); drips(w(6,'neeti',1), 7, .27, -5); pop(w(6,'daaralaki')-.2)
drips(w(7,'chinna')+.2, 5, .28, -6); a('bubble_rise', w(7,'kalisi'), -9, .8, .1, .3); pop(w(7,'pedda')); a('ding', w(7,'pedda')+.2, -5); a('drip', w(7,'kindiki')-.1, -1); a('whoosh', w(7,'kindiki')+.1, -9); pop(w(7,'kindiki')-.2); a('splash_big', w(7,'jaaruthundi')+.3, -9, .7, .02, .3)
[a('hammer_nail', w(8,'anduke')+.31+.628*i, -5, .4, .01, .1) for i in range(4)]; pop(w(8,'rendu')); a('whoosh', w(8,'pedda'), -6); pop(w(8,'pedda')); pop(w(8,'sagam')-.1); a('pot_tap', w(8,'sagam'), -6); a('whoosh', w(8,'konchem')+.1, -9); pop(w(8,'konchem')); a('water_pour', w(8,'neellanni'), -4, 1.7, .1, .4); a('ding', w(8,'tank'), -4); pop(w(8,'tank')-.1)
a('storm_wind', w(9,'balamaina')-.3, -5, 2.8, .3, .6); a('rope_creak', w(9,'sthambhalu')-.1, -3, 1.0, .05, .3); a('low_hit', w(9,'vangipoyayi'), -4); pop(w(9,'vangipoyayi')-.1); a('rope_creak', w(9,'vaipula'), -6, .8, .05, .3); a('hammer_nail', w(9,'thaallu')-.5, -6, .4, .01, .1); a('hammer_nail', w(9,'thaallu')-.05, -6, .4, .01, .1); a('ding', w(9,'kattaru'), -5); pop(w(9,'thaallu')-.3); wind(w(9,'vala'), 2.2); pop(w(9,'eduruga')-.3); a('ding', w(9,'eduruga'), -6); a('whoosh', w(9,'pakkaki')-.1, -7); a('low_hit', w(9,'neellu')+.1, -4); pop(w(9,'neellu'))
a('birds', P(10), -7); a('grow', w(10,'tank')-.1, -5); a('ding', w(10,'nindindi'), -2); pop(w(10,'tank')); a('water_pour', w(10,'pogamanchu')+.2, -8, 4.4, .3, .6); drips(w(10,'pogamanchu')+.4, 5, .5, -8); pop(w(10,'rojuki')); a('ding', w(10,'rendu'), -5); pop(w(10,'current')+.05); pop(w(10,'motor')); a('ding', w(10,'ledu',1), -5)
a('sad', w(11,'raavu')-.3, -6); pop(w(11,'neellu')-.3); a('low_hit', w(11,'thaagakoodadu'), -3); pop(w(11,'neruga')); a('water_pour', w(11,'mokkalaki')+.1, -5, 2.2, .1, .4); pop(w(11,'mokkalaki')); pop(w(11,'snaananiki')); a('ding', w(11,'panikosthayi'), -4)
a('ding', w(12,'lima')-.2, -2); pop(w(12,'lima')-.2); wind(P(12), 2.4, -8); pop(w(12,'abel')); a('ding', w(12,'abel'), -4); a('crowd', w(12,'cruz')+.1, -10, 1.3, .2, .5); [a('steps_wood', w(12,'chinnappudu')+.2+.8*i, -11, .35, .01, .1) for i in range(4)]; a('whoosh', w(12,'ippudu')+.1, -8); pop(w(12,'kondala')); a('ding', w(12,'aidellu'), -5); pop(w(12,'aidellu')-.2); a('birds', w(12,'aa'), -8); a('grow', w(12,'kooragayalu')-.3, -5); a('ding', w(12,'kooragayalu'), -4); pop(w(12,'kooragayalu')-.2)
K.done()
