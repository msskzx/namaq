import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P

s.wind(0, 3, 260, 1700, 0.026)
s.wind(3, 6, 160, 800, 0.022)
for page, opens in ((3, 1.6), (4, 2.4), (5, 3.1)):
    for knock in (0, 0.28, 0.56):
        s.hit(P[page] + opens - 1.1 + knock, 0.09, 178, parts=((1, 1, 30), (2.4, 0.5, 48)), nz=0.4, nd=140, L=0.3)
    s.creak(P[page] + opens, 1.6, 0.035)
for page in (4, 5):
    s.hit(P[page] + 1.1, 0.1, 96, parts=((1, 1, 16), (2.1, 0.5, 26)), nz=0.3, nd=90, L=0.5)
s.wind(6, 8, 700, 3600, 0.022)
s.wind(8, 9, 140, 620, 0.022)
s.save(sys.argv[1])
