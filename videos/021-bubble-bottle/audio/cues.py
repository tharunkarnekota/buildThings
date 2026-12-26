import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools"))
from cuekit import *; K = Cues(__file__); a, w, P = K.a, K.w, K.P
pop = lambda t, d=-5: a("pop", t, d)
def rep(n, t, L, s, d=-6, ln=.4):
    i = 0
    while i*s < L: a(n, t+i*s, d, ln, .01, .1); i += 1

bub = lambda t, L=1.6, d=-6: a('bubble_rise', t, d, L, .1, .3)
bub(.2, 2.4, -7); pop(.35); bub(w(1,'paiki')-.2, 1.6, -4); pop(w(1,'lopala')+.2); a('ding', w(1,'anthe'), -5)
a('sad', w(2,'pneumonia')-.1, -6); pop(w(2,'pneumonia')); a('strain', w(2,'kashtam'), -11, .8, .1, .3); a('whoosh', w(2,'pedda'), -8); a('low_hit', w(2,'lakshala'), -3); pop(w(2,'lakshala'))
a('whoosh', P(3)+.1, -8); pop(P(3)+.4); pop(w(3,'chinna')+.4); a('grow', w(3,'sanchulu')-.2, -7); a('drip', w(3,'neeru')-.1, -4); a('drip', w(3,'neeru')+.4, -5); pop(w(3,'neeru')); a('sad', w(3,'moosukupothayi')-.2, -5); a('low_hit', w(3,'moosukupothayi'), -4); pop(w(3,'avi'))
a('steam', w(4,'oxygen'), -11, 1.2, .2, .4); pop(w(4,'oxygen')); a('whoosh', w(4,'gaali'), -8); pop(w(4,'gaali')+.1); a('low_hit', w(4,'moosukupothunnayi'), -4); pop(w(4,'malli')); a('sad', w(4,'alasipothondi')-.3, -5); pop(w(4,'paapa'))
[a('squeak', w(5,'modatisari')+.1+.55*i, -8, .35, .02, .1) for i in range(3)]; a('strain', w(5,'chaala'), -8, .9, .1, .3); pop(w(5,'modatisari')); a('steam', w(5,'tharvatha')-.1, -9, 1.2, .1, .3); a('ding', w(5,'thelika'), -4); pop(w(5,'konchem')); pop(w(5,'tharvatha')); a('grow', w(5,'konchem',1), -6); pop(w(5,'konchem',1))
a('lid', w(6,'moosesthe')-.1, -4); pop(w(6,'moosesthe')); a('strain', w(6,'bayatike')-.2, -7, 1.2, .1, .3); a('low_hit', w(6,'pramaadam'), -3); pop(w(6,'pramaadam')); a('steam', w(6,'theristhe'), -7, 1.6, .1, .4); a('sad', w(6,'aagadu')-.2, -6); pop(w(6,'gaali'))
a('whoosh', w(7,'oka'), -8); a('ding', w(7,'kanipinchindi'), -3); pop(w(7,'khaali')); a('water_pour', w(7,'neellu')-.1, -5, 1.3, .1, .3); pop(w(7,'andulo')+.2); a('drip', w(7,'muncharu')-.1, -4); pop(w(7,'gottam')); bub(w(7,'neellani'), 2.2, -4); pop(w(7,'neellani')); a('ding', w(7,'budagalu'), -4); pop(w(7,'ave')); bub(w(7,'budagalu'), 1.4, -5)
bub(P(8)+.1, 3.0, -8); a('low_hit', w(8,'eduru'), -5); pop(w(8,'eduru')); pop(w(8,'gaali')); a('grow', w(8,'sanchulu'), -6); a('ding', w(8,'theriche')-.1, -3); pop(w(8,'theriche')-.3)
a('drip', w(9,'munchithe')-.2, -4); bub(w(9,'munchithe'), 1.4, -7); pop(w(9,'otthidi')); a('whoosh', w(9,'paiki'), -8); pop(w(9,'paiki')); a('ding', w(9,'aidu'), -5); pop(w(9,'aidu')); bub(w(9,'budagalu'), 2.4, -4); a('ding', w(9,'sarigga'), -4); pop(w(9,'budagalu'))
bub(P(10)+.1, 3.2, -9); a('ding', w(10,'thelikaga'), -4); pop(w(10,'thelikaga')); a('grow', w(10,'navvu')-.1, -6); pop(w(10,'navvu')-.2); a('low_hit', w(10,'ledu'), -7); pop(w(10,'pedda')+.2); bub(w(10,'budagala'), 2.0, -3); pop(w(10,'budagala'))
a('low_hit', w(11,'intlo'), -3); pop(w(11,'intlo')); a('low_hit', w(11,'pramaadam'), -4); pop(w(11,'otthidi')); bub(w(11,'aaspathrilo'), 2.0, -10); pop(w(11,'doctor')); a('ding', w(11,'ventane'), -5); pop(w(11,'ventane'))
a('ding', w(12,'mohammod')-.1, -2); pop(w(12,'mohammod')-.1); a('crowd', w(12,'chisti'), -9, 1.6, .2, .6); a('crickets', w(12,'modati')-.2, -9, 3.6, .3, .6); pop(w(12,'modati')); a('sad', w(12,'kaapadalekapoyaru')-.2, -6); a('paper', w(12,'ellu'), -7); pop(w(12,'aa')); a('ding', w(12,'vanda')-.4, -3); pop(w(12,'vanda')-.4); bub(w(12,'seesa'), 1.8, -8); a('paper', w(12,'rendu')+.2, -5); pop(w(12,'rendu')+.3); a('ding', w(12,'thaggayi')-.2, -3); pop(w(12,'pillala')); a('crowd', w(12,'thaggayi'), -8, 1.6, .2, .6)
K.done()
