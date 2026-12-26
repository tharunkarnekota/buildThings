import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools"))
from cuekit import *; K = Cues(__file__); a, w, P = K.a, K.w, K.P
wh = lambda t, L, db=-2: [a('windmill', t+4.4*i, db, min(4.7, L-4.4*i), .2, .4) for i in range(int(L//4.4)+1) if L-4.4*i > .4]
def pump(t, L, gap, db=-2):
    n = 0
    while n*gap < L-.3: a('pump', t+n*gap, db, min(gap+.2, L-n*gap), .03, .15); n += 1
a('bulb_off', 0.15, -3); a('sad', w(1,'ledu')+.1, -8); a('pop', 0.15, -6); a('pop', w(1,'diesel')-.1, -5); a('pot_tap', w(1,'konaleru'), -5); a('bolt', w(1,'naalugu')+.1, -6); a('stones', w(1,'veduru'), -5, .8, .02, .3); a('pop', w(1,'naalugu')+.15, -5); a('wind', w(1,'gaalithone')-.1, -3, 1.6, .2, .4); a('pop', w(1,'gaalithone'), -5)
a('straw', P(2)+.3, -6); a('pop', w(2,'vari')+.1, -5); pump(w(2,'meeru'), w(2,'chethulu')-w(2,'meeru'), 1.25, -1); a('strain', w(2,'chethulu'), -5, 1.0, .05, .2); pump(w(2,'chethulu')+.8, P(3)-w(2,'chethulu')-1.0, 1.6, -5); a('pop', w(2,'polam'), -5); a('sad', w(2,'endipoye'), -9)
a('wind', P(3), -3, 4.0, .2, .6); a('whoosh', P(3)+.2, -6); a('pop', w(3,'gaalipatam'), -5); a('pop', w(3,'gaali',1)+.2, -5); a('wind', w(3,'gaali',1), -3, 3.2, .3, .5); a('pop', w(3,'thippaleda')-.4, -5); a('ding', w(3,'thippaleda')-.3, -7); a('whoosh', w(3,'rendu')-.05, -5); a('low_hit', w(3,'rendu')+.75, -2); a('pop', w(3,'rendu'), -5); a('clank', w(3,'inupa')+.4, 0); a('pop', w(3,'inupa'), -5)
for k in range(4): a('bolt', w(3,'naalugu')+.05+.3*k, -3)
a('pop', w(3,'naalugu'), -5)
a('wind', P(4), -2, 2.4, .2, .4); wh(P(4)+.3, w(4,'charr')-P(4)-.3, -1); a('cloth_rip', w(4,'charr')-.1, 2); a('low_hit', w(4,'chirigipoyindi'), -4); a('pop', w(4,'chirigipoyindi')-.1, -5)
for k in range(4): a('clank', w(4,'anduke')+.65+.35*k, -4)
a('pop', w(4,'aluminium')-.2, -5); a('ding', w(4,'aluminium'), -5)
wh(P(5), w(5,'chakram',1)-P(5), -2); a('wind', P(5), -7, 3, .3, .6); a('sad', w(5,'raaledu')-.2, -7); a('pop', w(5,'okka'), -5); a('low_hit', w(5,'raaledu'), -4); wh(w(5,'chakram',1), P(6)-w(5,'chakram',1), -4); a('pop', w(5,'gundranga')-.1, -5); a('squeak', w(5,'pampu',1)+.1, -7, .8, .05, .2); a('pop', w(5,'paiki')-.1, -5)
for k in range(int((w(6,'alage')-P(6))/.19)): a('gear_tick', P(6)+.1+.19*k, -5)
a('pop', w(6,'kuttu')+.1, -5); a('pop', w(6,'soodi')-.1, -5); a('pop', w(6,'madhyalo'), -5); a('clank', w(6,'kaddee')+.1, -1); a('bolt', w(6,'biginchi')+.2, -2); a('pop', w(6,'pampuki')-.1, -5); a('ding', w(6,'pampuki'), -5)
wh(P(7), w(7,'dhan')-P(7), -4); a('whoosh', w(7,'paiki')-.1, -7); a('whoosh', w(7,'kindiki')-.1, -7); a('clank', w(7,'dhan'), -2); a('clank', w(7,'dhan',1), -2); a('water_pour', w(7,'dhan')+.2, 0, P(8)-w(7,'dhan')-.2, .1, .3); a('ding', w(7,'neellu'), -3); a('pop', w(7,'neellu')-.1, -5); a('crowd', w(7,'vachhesayi'), -10, 1.3, .1, .5)
a('squeak', P(8)+.1, -3, .9, .02, .3); a('low_hit', w(8,'aagipoyindi'), -3); a('pop', w(8,'aagipoyindi')-.1, -5); a('wind', w(8,'gaali'), -2, 2.8, .2, .4); a('pop', w(8,'gaali'), -6); a('rope_creak', w(8,'anduke')+.5, -2, 1.4, .1, .3); a('pop', w(8,'dikkuki')-.2, -5); wh(w(8,'dikkuki'), w(8,'tharvathi')-w(8,'dikkuki'), -4); wh(w(8,'tharvathi'), P(9)-w(8,'tharvathi'), -4); a('clank', w(8,'tharvathi')+.6, -3); a('rope_creak', w(8,'thaane')-.2, -4, 1.2, .1, .3); a('pop', w(8,'thoka')-.1, -5)
a('storm_wind', P(9), 1, 4.0, .1, .4); a('storm_wind', P(9)+3.7, -2, 3.6, .3, .5); wh(P(9), 3.5, -1); a('rope_creak', w(9,'oogipothondi')-.2, 0, 1.4, .05, .3); a('pop', P(9)+.1, -5); a('low_hit', w(9,'gatti'), 0); a('clank', w(9,'gatti')+.05, -2); a('pop', w(9,'gatti'), -5); a('ding', w(9,'aapestharu'), -6)
a('day', P(10), -8, 1.6, .1, .4); wh(P(10), w(10,'current')-P(10), -5); a('crickets', w(10,'raathri')-.1, -5, 2.4, .3, .5); a('water_pour', P(10)+.4, -4, 3.6, .3, .5); a('pop', w(10,'pagalu'), -5); a('pop', w(10,'raathri')-.1, -5); a('paper', w(10,'current'), -4); a('pop', w(10,'diesel')-.1, -4); a('ding', w(10,'kharchu'), -5)
a('squeak', P(11)+.1, -5, .8, .02, .3); a('sad', w(11,'raavu')-.2, -8); a('pop', P(11)+.3, -5); a('bolt', w(11,'veduru')+.4, -4); a('pop', w(11,'veduru')+.3, -5); a('ding', w(11,'maarchali'), -6)
a('whoosh', P(12), -7)
for k in range(12): a('gear_tick', P(12)+.5+.19*k, -6)
wh(w(12,'rendoo'), P(13)-w(12,'rendoo'), -4); a('water_pour', w(12,'neellu')-.3, -3, 1.4, .1, .4); a('ding', w(12,'thechhayi'), -4)
wh(P(13), 4.4, -7); a('pop', w(13,'mehtar')-.1, -5); a('pop', w(13,'mushtaq'), -6); a('pop', w(13,'naalugu')-.2, -5); a('ding', w(13,'naalugu'), -4); wh(w(13,'tharvatha'), P(14)-w(13,'tharvatha')-.1, -6); a('pop', w(13,'yaabhai')-.6, -5); a('ding', w(13,'yaabhai'), -4)
K.done()
