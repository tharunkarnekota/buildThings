import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools"))
from cuekit import *; K = Cues(__file__); a, w, P = K.a, K.w, K.P
pop = lambda t, d=-5: a("pop", t, d)
def rep(n, t, L, s, d=-6, ln=.4):
    i = 0
    while i*s < L: a(n, t+i*s, d, ln, .01, .1); i += 1

tick = lambda t, L, s=.24, d=-13: rep('gear_tick', t, L, s, d, .15)
night = lambda t, L, d=-10: a('crickets', t, d, L, .2, .3)
night(0, P(2)-.1, -9); tick(.1, 2.5); a('ding', .3, -7); pop(.3); a('lion_roar', w(1,'simhalu')-.2, 0); a('low_hit', w(1,'simhalu')-.1, -4); pop(w(1,'simhalu')-.1)
a('birds', P(2), -8); a('cow_moo', P(2)+.6, -8); pop(w(2,'padakondella')); night(w(2,'pakkane'), 3.6); a('storm_wind', w(2,'pakkane'), -12, 1.4, .3, .4); pop(w(2,'pakkane')+.2); a('whoosh', w(2,'dookutho')-.1, -1); a('fall', w(2,'dookutho')+.55, 0); a('cow_moo', w(2,'doddi')-.3, -4)
a('cow_moo', P(3)+.1, -8); a('low_hit', w(3,'oka')+.05, -3); a('sad', w(3,'oka')+.1, -6); pop(w(3,'oka')); rep('steps_wood', w(3,'kopamtho'), 3.6, 1.2, -10, 1.1); a('low_hit', w(3,'kopamtho')+.15, -4); pop(w(3,'kopamtho')+.2); a('cow_moo', w(3,'aavuloo'), -9, 1.2, .05, .3); a('lion_roar', w(3,'simhaloo'), -12, 1.2, .05, .3); pop(w(3,'aavuloo')+.6)
a('match', P(4), -4); a('fire', P(4)+.2, 0, w(4,'kani')-P(4), .2, .3); pop(w(4,'manta')); a('fire', w(4,'kani'), -2, P(5)-w(4,'kani')-.2, .1, .4); a('whoosh', w(4,'aavulu'), -8); a('low_hit', w(4,'inka')-.1, -4); pop(w(4,'inka')-.1)
a('fall', P(5)+.7, -3); a('straw', P(5)+.5, -4); pop(w(5,'dishtibomma')); night(w(5,'modati'), 2.6); a('ding', w(5,'venakki'), -5); pop(w(5,'modati')+.2); night(w(5,'rendo'), 3.6); pop(w(5,'bomma')-.1); a('whoosh', w(5,'malli')+.2, -1); a('fall', w(5,'malli')+.9, 0); a('cow_moo', w(5,'dookindi')+.4, -5, 1.1, .05, .3)
night(P(6), 3.6); rep('straw', P(6)+.2, 3.2, .6, -10, .4); a('bolt', w(6,'torch')-.3, -6); pop(w(6,'torch')); night(w(6,'aa'), 3.0); a('ding', w(6,'okka'), -3); pop(w(6,'okka')-.1); night(w(6,'kadile'), 4.6); a('lion_roar', w(6,'velugu'), -12, 1.0, .05, .3); pop(w(6,'velugu'))
tick(P(7), 2.8, .3, -8); a('sad', w(7,'raathrantha'), -7); pop(w(7,'raathrantha')); night(w(7,'mari'), 3.0); a('whoosh', w(7,'veluge')-.1, -8); a('ding', w(7,'thirigithe')-.2, -5); pop(w(7,'veluge')-.1)
a('wrench', P(8)+.3, -7, .8, .02, .2); pop(w(8,'torch')); a('bolt', w(8,'battery')-.1, -2); a('dynamo', w(8,'battery')+.3, -14, .9, .1, .3); pop(w(8,'battery')); night(w(8,'kani'), 5.6); a('bolt', w(8,'okesari')-.1, -2); a('ding', w(8,'okesari'), -8); a('low_hit', w(8,'velugu')-.1, -4); pop(w(8,'velugu')-.2); a('lion_roar', w(8,'simham'), -5)
a('ding', w(9,'indicator')-.1, -3); pop(w(9,'indicator')); [a('bolt', w(9,'tik')-.05+.4*i, -3 if i%2==0 else -7, .3) for i in range(4)]; night(w(9,'adi'), 3.8); tick(w(9,'light')-.2, 2.6, .3, -6); a('ding', w(9,'okadani')-.1, -4); pop(w(9,'okadani')-.1); night(w(9,'dooram'), 4.2); tick(w(9,'dooram'), 4.0, .28, -11); pop(w(9,'evaro'))
a('birds', P(10), -8); a('ding', w(10,'solar'), -6); pop(w(10,'solar')); a('dynamo', w(10,'nimputhundi')-.6, -12, 1.5, .2, .4); night(w(10,'raathrantha'), 2.2); tick(w(10,'raathrantha'), 2.1); pop(w(10,'kaapala')-.1); night(w(10,'kani'), 4.0); tick(w(10,'kani'), 3.9, .4, -11); a('low_hit', w(10,'nerchukuntundi')-.1, -5); pop(w(10,'nerchukuntundi')-.1); night(w(10,'anduke'), 3.4); tick(w(10,'anduke'), 3.3, .17, -10); a('ding', w(10,'theeru'), -5); pop(w(10,'theeru')-.1)
night(P(11), 3.4); tick(P(11), 3.3); a('lion_roar', w(11,'choosindi')-.1, -6, 1.2, .05, .4); a('ding', w(11,'venakki'), -2); pop(w(11,'venakki')); a('cow_moo', w(11,'aavulu')+.1, -6); a('ding', w(11,'kshemam'), -4); a('crowd', w(11,'kshemam'), -9, 2.0, .2, .5); pop(w(11,'aavulu')+.15)
night(P(12), 5.4, -12); tick(P(12), 4.8, .26); pop(w(12,'richard')-.1, -4); a('ding', w(12,'padakondellake')+.05, -4); pop(w(12,'padakondellake')+.1); tick(w(12,'ippudu'), 4.8, .26); pop(w(12,'rendu')-.9); a('ding', w(12,'mana')+.05, -5); pop(w(12,'mana')); a('ding', w(12,'europe')-.1, -2); a('crowd', w(12,'europe'), -6, 2.6, .2, .6); pop(w(12,'europe')-.1)
K.done()
