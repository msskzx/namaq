import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P


def cloth(at, gain=0.05):
    for i in range(6):
        s.hit(at + i * 0.17 + float(s.r.uniform(0, 0.09)), gain * float(s.r.uniform(0.4, 1)), float(s.r.uniform(90, 160)), parts=((1, 0.5, 40),), nz=0.9, nd=60, L=0.25)


s.crackle(0, 2)
s.wind(2, 3, 260, 1900, 0.05)
cloth(P[2] + 2.2)
s.wind(3, 6, 180, 1200, 0.042)
s.wind(6, 8, 300, 2100, 0.046)
cloth(P[6] + 1.4)
s.creak(P[7] + 2.0, 1.1, 0.04)
cloth(P[7] + 4.6, 0.04)
s.wind(8, 9, 160, 900, 0.036)
s.wind(9, 12, 240, 1500, 0.026)
s.crackle(9, 12)
s.wind(12, 13, 220, 1500, 0.04)
cloth(P[12] + 3.0, 0.04)
s.wind(13, 14, 90, 420, 0.026)
s.wind(14, 15, 400, 2300, 0.014)
s.save(sys.argv[1])
